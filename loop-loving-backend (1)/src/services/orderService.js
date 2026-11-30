const { ApiError } = require("../lib/errors");
const { validateOrderInput } = require("../lib/validate");
const { computeTotals, toPaise } = require("../lib/pricing");
const { verifyPaymentSignature } = require("../lib/razorpay");
const {
  canTransition,
  courierMayMove,
  mapCourierStatus,
} = require("../lib/orderState");
const { newOrderId } = require("../lib/ids");

const UNPAID_HOLD_MINUTES = 30;

// All data access goes through `repos` and all outbound calls through `razorpay`, so this file is
// unit-tested without a database or network (see test/).
function createOrderService({
  repos,
  razorpay,
  razorpaySecret,
  now = () => new Date(),
  log = console,
}) {
  const publicOrder = (o) => ({
    id: o.id,
    customerName: o.customerName,
    phone: o.phone,
    total: o.total,
    subtotal: o.subtotal,
    shipping: o.shipping,
    paymentMethod: o.paymentMethod,
    paid: o.paymentStatus === "paid",
    status: o.status,
    createdAt: o.createdAt,
    items: o.items.map((i) => ({
      name: i.name,
      variant: i.variant,
      quantity: i.quantity,
    })),
    history: (o.history || []).map((h) => ({ status: h.status, at: h.at })),
    shipment:
      o.shipment && o.shipment.awb
        ? {
            courier: o.shipment.courier,
            awb: o.shipment.awb,
            trackingUrl: o.shipment.trackingUrl,
            events: (o.shipment.events || []).map((e) => ({
              activity: e.activity,
              location: e.location,
              at: e.at,
            })),
          }
        : null,
  });

  async function releaseStock(items) {
    const per = {};
    items.forEach((i) => {
      per[i.productId] = (per[i.productId] || 0) + i.quantity;
    });
    for (const [id, q] of Object.entries(per))
      await repos.products.releaseStock(id, q);
  }

  async function createOrder(body) {
    const input = validateOrderInput(body);
    const ids = [...new Set(input.items.map((i) => i.productId))];
    const products = await repos.products.findByIds(ids);
    const byId = new Map(
      products.filter((p) => p.active !== false).map((p) => [p.id, p]),
    );
    for (const i of input.items)
      if (!byId.has(i.productId))
        throw new ApiError(
          400,
          "One of the items in your cart is no longer available",
          "UNKNOWN_PRODUCT",
        );

    const lines = input.items.map((i) => {
      const p = byId.get(i.productId);
      if (!p.variants.includes(i.variant))
        throw new ApiError(400, `Invalid option for ${p.name}`, "BAD_VARIANT");
      return {
        productId: p.id,
        name: p.name,
        variant: i.variant,
        note: i.note,
        quantity: i.quantity,
        price: p.price,
      };
    });
    const totals = computeTotals(lines);

    // Atomic stock reservation: each decrement only succeeds if enough stock remains, so the last item can't be oversold.
    const per = {};
    lines.forEach((l) => {
      per[l.productId] = (per[l.productId] || 0) + l.quantity;
    });
    const reserved = [];
    for (const [id, q] of Object.entries(per)) {
      if (!(await repos.products.reserveStock(id, q))) {
        for (const r of reserved) await repos.products.releaseStock(r.id, r.q);
        throw new ApiError(
          409,
          `Sorry, ${byId.get(id).name} is out of stock in that quantity`,
          "OUT_OF_STOCK",
        );
      }
      reserved.push({ id, q });
    }

    const t = now(),
      online = input.paymentMethod === "ONLINE";
    const base = {
      customerName: input.customerName,
      phone: input.phone,
      email: input.email,
      address: input.address,
      pincode: input.pincode,
      paymentMethod: input.paymentMethod,
      items: lines,
      ...totals,
      status: online ? "Pending Payment" : "Placed",
      paymentStatus: online ? "unpaid" : "cod_pending",
      history: [{ status: online ? "Pending Payment" : "Placed", at: t }],
      createdAt: t,
      expiresAt: online
        ? new Date(t.getTime() + UNPAID_HOLD_MINUTES * 60000)
        : null,
    };
    let order;
    try {
      for (let n = 0; ; n++) {
        try {
          order = await repos.orders.insert({ ...base, id: newOrderId() });
          break;
        } catch (e) {
          if (e.code !== "DUPLICATE_ID" || n > 4) throw e;
        }
      }
    } catch (e) {
      await releaseStock(lines);
      throw e;
    }

    if (!online) return { order: publicOrder(order) };

    try {
      const rz = await razorpay.createOrder({
        amountPaise: toPaise(order.total),
        receipt: order.id,
        notes: { orderId: order.id },
      });
      await repos.orders.update(order.id, { razorpayOrderId: rz.id });
      return {
        order: publicOrder(order),
        razorpay: {
          keyId: razorpay.keyId,
          orderId: rz.id,
          amount: rz.amount,
          currency: rz.currency || "INR",
        },
      };
    } catch (e) {
      log.error("Razorpay order creation failed", order.id, e.message);
      await repos.orders.transition(
        order.id,
        "Pending Payment",
        "Cancelled",
        t,
        { cancelReason: "Payment gateway error" },
      );
      await releaseStock(lines);
      throw new ApiError(
        502,
        "Could not start the payment. Please try again or choose Cash on Delivery.",
        "GATEWAY",
      );
    }
  }

  // Shared by the browser callback and the webhook. Safe to run any number of times for the same payment.
  async function applyPayment({ order, paymentId, amountPaise }) {
    if (amountPaise != null && amountPaise !== toPaise(order.total)) {
      await repos.orders.update(order.id, {
        flag: `Amount mismatch: paid ${amountPaise} paise, expected ${toPaise(order.total)}`,
      });
      log.error("Payment amount mismatch", order.id);
      throw new ApiError(
        409,
        "Payment amount did not match the order. We will contact you.",
        "AMOUNT_MISMATCH",
      );
    }
    const paid = await repos.orders.markPaid(order.id, {
      paymentId,
      at: now(),
    });
    if (paid) return paid;
    const cur = await repos.orders.findById(order.id);
    if (cur.paymentStatus === "paid" && cur.paymentId === paymentId) return cur; // already processed
    if (cur.status === "Cancelled") {
      // paid after the hold expired
      await repos.orders.update(order.id, {
        paymentStatus: "paid",
        paymentId,
        refundStatus: "refund_pending",
        flag: "Payment received after order was cancelled – refund needed",
      });
      throw new ApiError(
        409,
        "Your order had expired before payment arrived. Your money will be refunded.",
        "LATE_PAYMENT",
      );
    }
    throw new ApiError(
      409,
      "This order cannot accept that payment",
      "BAD_STATE",
    );
  }

  async function verifyPayment({
    orderId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  }) {
    const order = await repos.orders.findById(String(orderId || ""));
    if (
      !order ||
      order.paymentMethod !== "ONLINE" ||
      !order.razorpayOrderId ||
      order.razorpayOrderId !== razorpay_order_id
    )
      throw new ApiError(400, "Payment could not be verified", "BAD_PAYMENT");
    if (
      !verifyPaymentSignature({
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        signature: razorpay_signature,
        secret: razorpaySecret,
      })
    )
      throw new ApiError(400, "Payment signature is invalid", "BAD_SIGNATURE");
    return {
      order: publicOrder(
        await applyPayment({ order, paymentId: razorpay_payment_id }),
      ),
    };
  }

  // Razorpay webhook (signature already verified by the route). eventId makes retries harmless.
  async function handleRazorpayEvent(event, eventId) {
    const key = eventId ? "rzp:" + eventId : null;
    if (key && (await repos.webhookEvents.has(key))) return { duplicate: true };
    const result = await processRazorpayEvent(event);
    if (key) await repos.webhookEvents.add(key); // recorded only AFTER success, so a crash means Razorpay's retry is processed
    return result;
  }
  async function processRazorpayEvent(event) {
    if (!["payment.captured", "order.paid"].includes(event.event))
      return { ignored: event.event };
    const pay =
      event.payload && event.payload.payment && event.payload.payment.entity;
    if (!pay || !pay.order_id || !pay.id)
      return { ignored: "no payment entity" };
    const order = await repos.orders.findByRazorpayOrderId(pay.order_id);
    if (!order) return { ignored: "unknown order" };
    try {
      await applyPayment({ order, paymentId: pay.id, amountPaise: pay.amount });
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      return { flagged: e.code };
    }
    return { ok: true };
  }

  async function track(id, phone) {
    const o = await repos.orders.findById(String(id || "").toUpperCase());
    if (!o || o.phone !== String(phone || "").trim())
      throw new ApiError(404, "Order not found", "NOT_FOUND");
    return { order: publicOrder(o) };
  }

  // Admin status changes. Cancelling returns stock; a paid online order is flagged for a manual refund.
  async function setStatus(id, to) {
    const o = await repos.orders.findById(id);
    if (!o) throw new ApiError(404, "Order not found");
    if (!canTransition(o.status, to))
      throw new ApiError(
        409,
        `Cannot change an order from ${o.status} to ${to}`,
        "BAD_TRANSITION",
      );
    const extra = {};
    if (to === "Delivered" && o.paymentMethod === "COD")
      extra.paymentStatus = "paid";
    if (to === "Cancelled" && o.paymentStatus === "paid")
      extra.refundStatus = "refund_pending";
    const u = await repos.orders.transition(id, o.status, to, now(), extra);
    if (!u)
      throw new ApiError(
        409,
        "Order changed while you were editing it. Reload and try again.",
        "CONFLICT",
      );
    if (to === "Cancelled") await releaseStock(o.items);
    return u;
  }

  // Courier updates (Shiprocket webhook). Forward-only; unknown or exception statuses are recorded but never move the order.
  async function applyCourierUpdate({ awb, statusText, location, at }) {
    const o = await repos.orders.findByAwb(String(awb || ""));
    if (!o) return { ignored: "unknown awb" };
    await repos.orders.pushShipmentEvent(o.id, {
      activity: statusText,
      location: location || "",
      at: at || now(),
    });
    const to = mapCourierStatus(statusText);
    if (!courierMayMove(o.status, to)) return { recorded: true };
    const extra =
      to === "Delivered" && o.paymentMethod === "COD"
        ? { paymentStatus: "paid" }
        : {};
    await repos.orders.transition(o.id, o.status, to, now(), extra);
    return { moved: to };
  }

  // Run every few minutes: cancel online orders nobody paid for and put the stock back.
  async function expireUnpaid() {
    const stale = await repos.orders.findExpired(now());
    let n = 0;
    for (const o of stale) {
      const u = await repos.orders.transition(
        o.id,
        "Pending Payment",
        "Cancelled",
        now(),
        { cancelReason: "Payment not completed in time" },
      );
      if (u) {
        await releaseStock(o.items);
        n++;
      }
    }
    return n;
  }

  return {
    createOrder,
    verifyPayment,
    handleRazorpayEvent,
    track,
    setStatus,
    applyCourierUpdate,
    expireUnpaid,
    publicOrder,
  };
}
module.exports = { createOrderService, UNPAID_HOLD_MINUTES };

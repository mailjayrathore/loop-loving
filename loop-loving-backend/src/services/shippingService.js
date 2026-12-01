const { ApiError } = require("../lib/errors");
const { buildOrderPayload, parseAwb } = require("../lib/shiprocket");

function createShippingService({ repos, shiprocket }) {
  // Books a courier for a PACKED order. Never books twice; if a previous attempt got as far as creating the
  // Shiprocket order but not the AWB, it resumes from there instead of creating a duplicate.
  async function book(orderId, opts) {
    const o = await repos.orders.findById(orderId);
    if (!o) throw new ApiError(404, "Order not found");
    if (o.status !== "Packed")
      throw new ApiError(
        409,
        "Mark the order as Packed before booking a courier",
        "NOT_PACKED",
      );
    if (o.shipment && o.shipment.awb)
      throw new ApiError(
        409,
        "A courier is already booked for this order",
        "ALREADY_BOOKED",
      );
    if (!opts || !opts.city || !opts.state)
      throw new ApiError(400, "City and state are required to book a courier");
    const payload = buildOrderPayload(o, opts, shiprocket.pickupLocation);
    if (!shiprocket.live)
      return {
        dryRun: true,
        message: "Shipping is in dry-run mode: nothing was booked.",
        payload,
      };

    let shipmentId = o.shipment && o.shipment.shipmentId;
    if (!shipmentId) {
      const c = await shiprocket.createOrder(payload);
      if (!c.shipment_id)
        throw new ApiError(
          502,
          "Shiprocket did not return a shipment id",
          "SHIPROCKET",
        );
      shipmentId = String(c.shipment_id);
      await repos.orders.update(o.id, {
        "shipment.shiprocketOrderId": String(c.order_id || ""),
        "shipment.shipmentId": shipmentId,
      });
    }
    const awb = parseAwb(await shiprocket.assignAwb(shipmentId));
    if (!awb)
      throw new ApiError(
        502,
        "Shiprocket has not assigned a courier yet. Retry to resume (no duplicate will be created).",
        "NO_AWB",
      );
    await repos.orders.update(o.id, {
      "shipment.awb": awb.awb,
      "shipment.courier": awb.courier,
      "shipment.trackingUrl": `https://shiprocket.co/tracking/${awb.awb}`,
    });
    return { booked: true, awb: awb.awb, courier: awb.courier };
  }
  return { book };
}
module.exports = { createShippingService };

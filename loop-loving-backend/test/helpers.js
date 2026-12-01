const crypto = require("crypto");
const { createOrderService } = require("../src/services/orderService");

// In-memory repos with the same atomic "update only if condition holds" semantics as the Mongo ones.
function fakeRepos(products) {
  const P = new Map(
    products.map((p) => [p.id, { active: true, variants: ["Standard"], ...p }]),
  );
  const O = new Map(),
    W = new Set();
  const clone = (x) => (x ? structuredClone(x) : null);
  return {
    _P: P,
    _O: O,
    products: {
      async findByIds(ids) {
        return ids.map((i) => clone(P.get(i))).filter(Boolean);
      },
      async reserveStock(id, q) {
        const p = P.get(id);
        if (!p || p.stock < q) return false;
        p.stock -= q;
        return true;
      },
      async releaseStock(id, q) {
        const p = P.get(id);
        if (p) p.stock += q;
      },
    },
    orders: {
      async insert(d) {
        if (O.has(d.id)) {
          const e = new Error("dup");
          e.code = "DUPLICATE_ID";
          throw e;
        }
        O.set(d.id, clone(d));
        return clone(d);
      },
      async findById(id) {
        return clone(O.get(id));
      },
      async findByRazorpayOrderId(r) {
        return clone([...O.values()].find((o) => o.razorpayOrderId === r));
      },
      async findByAwb(a) {
        return clone(
          [...O.values()].find((o) => o.shipment && o.shipment.awb === a),
        );
      },
      async update(id, f) {
        Object.assign(O.get(id), f);
        return clone(O.get(id));
      },
      async markPaid(id, { paymentId, at }) {
        const o = O.get(id);
        if (
          !o ||
          o.paymentStatus !== "unpaid" ||
          o.status !== "Pending Payment"
        )
          return null;
        Object.assign(o, {
          paymentStatus: "paid",
          paymentId,
          status: "Placed",
          expiresAt: null,
        });
        o.history.push({ status: "Placed", at });
        return clone(o);
      },
      async transition(id, from, to, at, extra = {}) {
        const o = O.get(id);
        if (!o || o.status !== from) return null;
        Object.assign(o, extra, { status: to });
        o.history.push({ status: to, at });
        return clone(o);
      },
      async pushShipmentEvent(id, ev) {
        const o = O.get(id);
        o.shipment = o.shipment || { events: [] };
        o.shipment.events = o.shipment.events || [];
        o.shipment.events.push(ev);
      },
      async findExpired(now) {
        return [...O.values()]
          .filter(
            (o) =>
              o.status === "Pending Payment" &&
              o.expiresAt &&
              o.expiresAt <= now,
          )
          .map(clone);
      },
    },
    webhookEvents: {
      async has(id) {
        return W.has(id);
      },
      async add(id) {
        W.add(id);
      },
    },
  };
}

const SECRET = "test_secret";
const sign = (oid, pid) =>
  crypto.createHmac("sha256", SECRET).update(`${oid}|${pid}`).digest("hex");
const PRODUCTS = [
  { id: "k1", name: "Keychain", price: 249, stock: 15 },
  { id: "b1", name: "Bag", price: 549, stock: 1 },
  {
    id: "g1",
    name: "Dress",
    price: 649,
    stock: 7,
    variants: ["Standard", "Large"],
  },
];
function setup({ products = PRODUCTS, rzFail = false, clock } = {}) {
  const repos = fakeRepos(products);
  let seq = 0,
    time = clock || new Date("2026-12-01T10:00:00Z");
  const rzCalls = [];
  const razorpay = {
    keyId: "rzp_test_x",
    async createOrder(a) {
      rzCalls.push(a);
      if (rzFail) throw new Error("boom");
      return { id: "order_" + ++seq, amount: a.amountPaise, currency: "INR" };
    },
  };
  const svc = createOrderService({
    repos,
    razorpay,
    razorpaySecret: SECRET,
    now: () => new Date(time),
    log: { error() {} },
  });
  return {
    repos,
    svc,
    rzCalls,
    advance: (ms) => {
      time = new Date(time.getTime() + ms);
    },
  };
}
const body = (items, over = {}) => ({
  customer: { name: "Asha Rao", phone: "9876543210", email: "" },
  address: "12 MG Road, Jaipur",
  pincode: "302001",
  paymentMethod: "COD",
  items,
  ...over,
});
module.exports = { setup, body, sign, SECRET };

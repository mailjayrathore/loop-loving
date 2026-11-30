const http = require("http");
const PR = {
  k1: { id: "k1", name: "Red Bow Pearl Keychain", price: 249, stock: 15 },
  b1: { id: "b1", name: "Rose Pouch Bag", price: 777, stock: 6 },
};
const O = {};
let n = 1000;
http
  .createServer((q, s) => {
    const u = new URL(q.url, "http://x");
    s.setHeader("Access-Control-Allow-Origin", "*");
    s.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (q.method == "OPTIONS") {
      s.writeHead(204);
      return s.end();
    }
    const j = (c, d) => {
      s.writeHead(c, { "Content-Type": "application/json" });
      s.end(JSON.stringify(d));
    };
    let b = "";
    q.on("data", (c) => (b += c));
    q.on("end", () => {
      b = b ? JSON.parse(b) : {};
      if (u.pathname == "/api/products")
        return j(200, { products: Object.values(PR) });
      if (u.pathname == "/api/orders" && q.method == "POST") {
        if (b.items.some((i) => !PR[i.productId]))
          return j(400, { message: "Unknown product" });
        const total =
          b.items.reduce((a, i) => a + PR[i.productId].price * i.quantity, 0) +
          0;
        const id = "LL-" + ++n;
        const o = (O[id] = {
          id,
          total,
          phone: b.customer.phone,
          customerName: b.customer.name,
          paymentMethod: b.paymentMethod,
          paid: false,
          status: "Placed",
          items: b.items.map((i) => ({
            name: PR[i.productId].name,
            variant: i.variant,
            quantity: i.quantity,
          })),
          history: [{ status: "Placed", at: new Date().toISOString() }],
        });
        global.last = b;
        if (b.paymentMethod == "COD") {
          return j(201, { order: o });
        }
        return j(201, {
          order: o,
          razorpay: {
            keyId: "rzp_test_x",
            orderId: "order_" + id,
            amount: total * 100,
            currency: "INR",
          },
        });
      }
      if (u.pathname == "/api/payments/verify") {
        const o = O[b.orderId];
        if (b.razorpay_signature != "sig_ok")
          return j(400, { message: "Signature mismatch" });
        o.paid = true;
        return j(200, { order: o });
      }
      if (u.pathname == "/api/orders/track") {
        const o = O[u.searchParams.get("id")];
        if (!o || o.phone != u.searchParams.get("phone"))
          return j(404, { message: "Order not found" });
        return j(200, {
          order: {
            ...o,
            status: "Shipped",
            history: [
              ...o.history,
              { status: "Shipped", at: new Date().toISOString() },
            ],
            shipment: {
              courier: "Delhivery",
              awb: "AWB123",
              trackingUrl: "javascript:alert(1)",
              events: [
                {
                  activity: "Picked up",
                  location: "Jaipur",
                  at: new Date().toISOString(),
                },
              ],
            },
          },
        });
      }
      j(404, { message: "nope" });
    });
  })
  .listen(8799, () => console.log("mock up"));

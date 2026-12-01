const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { ApiError } = require("./lib/errors");
const { verifyWebhookSignature, safeEqual } = require("./lib/razorpay");

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
const limiter = (windowMin, max) =>
  rateLimit({
    windowMs: windowMin * 60000,
    limit: max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests. Please try again shortly." },
  });
const publicProduct = (p) => ({
  id: p.id,
  name: p.name,
  category: p.category,
  price: p.price,
  mrp: p.mrp,
  stock: p.stock,
  variants: p.variants,
});
const num = (v, min, max) =>
  typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;

function createApp({ svc, repos, shipping, config, log = console }) {
  const app = express();
  app.set("trust proxy", 1); // behind Render/Railway's proxy, so rate limits see the real client IP
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin: (o, cb) => cb(null, !o || config.allowedOrigins.includes(o)),
      methods: ["GET", "POST", "PATCH"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );

  // ---- Webhooks: need the RAW body for signature checks, so they are mounted before express.json() ----
  app.post(
    "/api/webhooks/razorpay",
    express.raw({ type: "*/*", limit: "200kb" }),
    wrap(async (req, res) => {
      if (
        !verifyWebhookSignature(
          req.body,
          req.get("x-razorpay-signature"),
          config.razorpay.webhookSecret,
        )
      )
        return res.status(400).json({ message: "Invalid signature" });
      let event;
      try {
        event = JSON.parse(req.body.toString("utf8"));
      } catch {
        return res.status(400).json({ message: "Bad JSON" });
      }
      const out = await svc.handleRazorpayEvent(
        event,
        req.get("x-razorpay-event-id"),
      );
      res.json({ received: true, ...out }); // an exception here returns 500 so Razorpay retries
    }),
  );
  app.post(
    "/api/webhooks/shiprocket",
    express.json({ limit: "200kb" }),
    wrap(async (req, res) => {
      if (
        !config.shiprocket.webhookToken ||
        !safeEqual(req.get("x-api-key"), config.shiprocket.webhookToken)
      )
        return res.status(401).json({ message: "Unauthorized" });
      const b = req.body || {},
        scans = Array.isArray(b.scans) ? b.scans : [],
        last = scans[scans.length - 1] || {};
      const out = await svc.applyCourierUpdate({
        awb: b.awb,
        statusText: b.current_status || b.shipment_status,
        location: last.location,
        at: new Date(),
      });
      res.json({ received: true, ...out });
    }),
  );

  app.use(express.json({ limit: "20kb" }));
  app.get("/health", (req, res) => res.json({ ok: true }));

  // ---- Public storefront API ----
  app.get(
    "/api/products",
    wrap(async (req, res) => {
      res.set("Cache-Control", "public, max-age=15");
      res.json({
        products: (await repos.products.listActive()).map(publicProduct),
      });
    }),
  );
  app.post(
    "/api/orders",
    limiter(15, 30),
    wrap(async (req, res) =>
      res.status(201).json(await svc.createOrder(req.body)),
    ),
  );
  app.post(
    "/api/payments/verify",
    limiter(15, 60),
    wrap(async (req, res) => res.json(await svc.verifyPayment(req.body || {}))),
  );
  app.get(
    "/api/orders/track",
    limiter(15, 40),
    wrap(async (req, res) =>
      res.json(await svc.track(req.query.id, req.query.phone)),
    ),
  );

  // ---- Admin ----
  const loginOk = async (email, password) => {
    // Always run the hash comparison so response time doesn't reveal whether the email was right.
    const ok = await bcrypt.compare(
      String(password || ""),
      config.admin.passwordHash,
    );
    return ok && String(email || "").toLowerCase() === config.admin.email;
  };
  app.post(
    "/api/admin/login",
    limiter(15, 10),
    wrap(async (req, res) => {
      if (
        !(await loginOk(
          req.body && req.body.email,
          req.body && req.body.password,
        ))
      )
        throw new ApiError(401, "Wrong email or password");
      res.json({
        token: jwt.sign({ role: "admin" }, config.jwtSecret, {
          algorithm: "HS256",
          expiresIn: "12h",
        }),
      });
    }),
  );
  const admin = express.Router();
  admin.use(limiter(1, 120), (req, res, next) => {
    try {
      const m = /^Bearer (.+)$/.exec(req.get("authorization") || "");
      const p =
        m && jwt.verify(m[1], config.jwtSecret, { algorithms: ["HS256"] });
      if (!p || p.role !== "admin") throw new Error("no");
      next();
    } catch {
      next(new ApiError(401, "Please sign in"));
    }
  });
  admin.get(
    "/stats",
    wrap(async (req, res) => res.json(await repos.orders.stats())),
  );
  admin.get(
    "/orders",
    wrap(async (req, res) => {
      const f = {};
      if (typeof req.query.status === "string") f.status = req.query.status;
      if (req.query.needsRefund === "1") f.refundStatus = "refund_pending";
      res.json({
        orders: await repos.orders.list(
          f,
          Math.min(Number(req.query.limit) || 100, 200),
        ),
      });
    }),
  );
  admin.get(
    "/orders/:id",
    wrap(async (req, res) => {
      const o = await repos.orders.findById(req.params.id);
      if (!o) throw new ApiError(404, "Order not found");
      res.json({ order: o });
    }),
  );
  admin.patch(
    "/orders/:id/status",
    wrap(async (req, res) =>
      res.json({
        order: await svc.setStatus(req.params.id, req.body && req.body.status),
      }),
    ),
  );
  admin.post(
    "/orders/:id/ship",
    wrap(async (req, res) =>
      res.json(await shipping.book(req.params.id, req.body || {})),
    ),
  );
  admin.post(
    "/orders/:id/refund-done",
    wrap(async (req, res) => {
      // you refund in the Razorpay dashboard, then record it here
      const o = await repos.orders.findById(req.params.id);
      if (!o || o.refundStatus !== "refund_pending")
        throw new ApiError(409, "No refund is pending for this order");
      res.json({
        order: await repos.orders.update(o.id, { refundStatus: "refunded" }),
      });
    }),
  );
  admin.get(
    "/products",
    wrap(async (req, res) =>
      res.json({ products: await repos.products.listAll() }),
    ),
  );
  admin.patch(
    "/products/:id",
    wrap(async (req, res) => {
      const b = req.body || {},
        f = {};
      if (b.price !== undefined) {
        if (!num(b.price, 0, 1e6)) throw new ApiError(400, "Invalid price");
        f.price = b.price;
      }
      if (b.mrp !== undefined) {
        if (!num(b.mrp, 0, 1e6)) throw new ApiError(400, "Invalid MRP");
        f.mrp = b.mrp;
      }
      if (b.stock !== undefined) {
        if (!Number.isInteger(b.stock) || !num(b.stock, 0, 1e5))
          throw new ApiError(400, "Invalid stock");
        f.stock = b.stock;
      }
      if (b.weightKg !== undefined) {
        if (!num(b.weightKg, 0.01, 50))
          throw new ApiError(400, "Invalid weight");
        f.weightKg = b.weightKg;
      }
      if (b.active !== undefined) f.active = !!b.active; // "delete" = deactivate, so old orders keep their product
      for (const k of ["name", "category", "description"])
        if (typeof b[k] === "string" && b[k].trim())
          f[k] = b[k].trim().slice(0, 500);
      if (!Object.keys(f).length) throw new ApiError(400, "Nothing to update");
      const p = await repos.products.update(req.params.id, f);
      if (!p) throw new ApiError(404, "Product not found");
      res.json({ product: p });
    }),
  );
  app.use("/api/admin", admin);

  app.use("/api", (req, res) => res.status(404).json({ message: "Not found" }));
  app.use((err, req, res, next) => {
    // eslint-disable-line no-unused-vars
    if (err instanceof ApiError)
      return res
        .status(err.status)
        .json({ message: err.message, code: err.code });
    if (err.type === "entity.parse.failed" || err.type === "entity.too.large")
      return res.status(400).json({ message: "Invalid request body" });
    log.error("Unhandled error", err);
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });
  });
  return app;
}
module.exports = { createApp };

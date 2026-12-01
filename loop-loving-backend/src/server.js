require("dotenv").config();
const mongoose = require("mongoose");
const { load } = require("./config");
const { createMongoRepos } = require("./repos/mongoRepos");
const { createClient } = require("./lib/razorpay");
const { createShiprocket } = require("./lib/shiprocket");
const { createOrderService } = require("./services/orderService");
const { createShippingService } = require("./services/shippingService");
const { createApp } = require("./app");

(async () => {
  const config = load();
  await mongoose.connect(config.mongoUri);
  const repos = createMongoRepos();
  const razorpay = createClient({
    keyId: config.razorpay.keyId,
    keySecret: config.razorpay.keySecret,
  });
  const svc = createOrderService({
    repos,
    razorpay,
    razorpaySecret: config.razorpay.keySecret,
  });
  const shiprocket = createShiprocket(config.shiprocket);
  const app = createApp({
    svc,
    repos,
    shipping: createShippingService({ repos, shiprocket }),
    config,
  });

  const timer = setInterval(
    () =>
      svc
        .expireUnpaid()
        .then((n) => n && console.log(`Released ${n} unpaid order(s)`))
        .catch((e) => console.error("expireUnpaid failed", e)),
    5 * 60000,
  );
  const server = app.listen(config.port, () =>
    console.log(
      `Loop Loving API on :${config.port} | Razorpay ${config.razorpay.mode} | Shiprocket ${shiprocket.live ? "LIVE" : "dry-run"}`,
    ),
  );
  const stop = () => {
    clearInterval(timer);
    server.close(() => mongoose.disconnect().then(() => process.exit(0)));
  };
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});

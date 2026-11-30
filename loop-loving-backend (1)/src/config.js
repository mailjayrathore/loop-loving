function load(env = process.env) {
  const errs = [],
    need = (k) => {
      if (!env[k]) errs.push(`${k} is required`);
      return env[k];
    };
  const c = {
    port: Number(env.PORT) || 4000,
    mongoUri: need("MONGODB_URI"),
    jwtSecret: need("JWT_SECRET"),
    admin: {
      email: (need("ADMIN_EMAIL") || "").toLowerCase(),
      passwordHash: need("ADMIN_PASSWORD_HASH"),
    },
    allowedOrigins: (env.ALLOWED_ORIGINS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    razorpay: {
      mode: env.RAZORPAY_MODE || "test",
      keyId: need("RAZORPAY_KEY_ID"),
      keySecret: need("RAZORPAY_KEY_SECRET"),
      webhookSecret: need("RAZORPAY_WEBHOOK_SECRET"),
    },
    shiprocket: {
      mode: env.SHIPROCKET_MODE || "dry_run", // dry_run (default) | live
      allowLive: env.SHIPROCKET_ALLOW_LIVE === "yes", // second, explicit switch: both must be set to ever book a courier
      email: env.SHIPROCKET_EMAIL || "",
      password: env.SHIPROCKET_PASSWORD || "",
      pickupLocation: env.SHIPROCKET_PICKUP_LOCATION || "Primary",
      webhookToken: env.SHIPROCKET_WEBHOOK_TOKEN || "",
    },
  };
  if (c.jwtSecret && c.jwtSecret.length < 32)
    errs.push("JWT_SECRET must be at least 32 characters");
  if (!["test", "live"].includes(c.razorpay.mode))
    errs.push('RAZORPAY_MODE must be "test" or "live"');
  // Mode guard: test keys can never run in live mode, and live keys can never run in test mode.
  if (
    c.razorpay.keyId &&
    !c.razorpay.keyId.startsWith(`rzp_${c.razorpay.mode}_`)
  )
    errs.push(
      `RAZORPAY_KEY_ID does not match RAZORPAY_MODE=${c.razorpay.mode} (expected a key starting rzp_${c.razorpay.mode}_)`,
    );
  if (!["dry_run", "live"].includes(c.shiprocket.mode))
    errs.push('SHIPROCKET_MODE must be "dry_run" or "live"');
  if (
    c.shiprocket.mode === "live" &&
    c.shiprocket.allowLive &&
    (!c.shiprocket.email || !c.shiprocket.password)
  )
    errs.push(
      "SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD are required for live shipping",
    );
  if (!c.allowedOrigins.length)
    errs.push("ALLOWED_ORIGINS is required (comma-separated storefront URLs)");
  if (errs.length)
    throw new Error("Invalid configuration:\n - " + errs.join("\n - "));
  return c;
}
module.exports = { load };

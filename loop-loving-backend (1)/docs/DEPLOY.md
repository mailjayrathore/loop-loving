# Deploying

## 1. Accounts you create (the code can't do this for you)
1. **MongoDB Atlas** (free M0 is fine to start): create a cluster, a database user, and allow network access (0.0.0.0/0 is common for Render; use a strong password). Copy the connection string into `MONGODB_URI`, adding `/loopLoving` as the database name.
2. **Razorpay**: Dashboard → switch to **Test mode** → Settings → API Keys → generate. You get `rzp_test_…` key id and secret.
3. **Shiprocket** (later): create a *dedicated API user* (Settings → API → Add new API user) – don't use your main login. Add a pickup address and note its name.

## 2. Host the API (Render example)
- New → Web Service → connect the backend GitHub repo. Build: `npm install`. Start: `npm start`. (Or use `render.yaml`.)
- Add every variable from `.env.example` in the dashboard. `ALLOWED_ORIGINS` = your storefront URL exactly (https, no trailing slash).
- Generate `JWT_SECRET`: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
- Generate the admin hash locally: `npm run hash-password -- "your long password"`.
- After the first deploy, run the seed once (Render shell, or locally with the same `MONGODB_URI`): `npm run seed`.
- Check `https://YOUR-API/health` returns `{"ok":true}` and `https://YOUR-API/api/products` lists products.
- Free tiers sleep when idle; the first request after a pause is slow. Use a paid instance before launch.

## 3. Razorpay webhook
Razorpay Dashboard → Settings → Webhooks → Add:
- URL: `https://YOUR-API/api/webhooks/razorpay`
- Secret: any long random string → also set it as `RAZORPAY_WEBHOOK_SECRET`
- Events: `payment.captured` and `order.paid`
Also make sure payments are set to **auto-capture** (Settings → Payment capture), otherwise `payment.captured` never fires.

## 4. Connect the storefront
In the storefront repo, `js/api-layer.js`: set `const LL_API_URL='https://YOUR-API';` then redeploy the site (Netlify/GitHub Pages).

## 5. Shiprocket (only after test-mode orders work)
Set `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD`, `SHIPROCKET_PICKUP_LOCATION`, and a random `SHIPROCKET_WEBHOOK_TOKEN`. Leave `SHIPROCKET_MODE=dry_run` and try `POST /api/admin/orders/:id/ship` – it returns the payload it *would* send. In Shiprocket's webhook settings use `https://YOUR-API/api/webhooks/shiprocket` with the same token as the `x-api-key` header. Going live is a deliberate two-step: `SHIPROCKET_MODE=live` **and** `SHIPROCKET_ALLOW_LIVE=yes`.

## 6. Going live with real money
Only after `docs/LAUNCH-CHECKLIST.md` is fully ticked: complete Razorpay KYC, generate **live** keys, set `RAZORPAY_MODE=live` with the `rzp_live_…` key, create a *live-mode* webhook (live and test have separate webhooks/secrets), redeploy.

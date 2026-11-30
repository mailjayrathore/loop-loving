# Loop Loving backend

Node 20+ / Express / MongoDB API for the Loop Loving storefront: server-side pricing, Cash on Delivery,
Razorpay online payments, order tracking, an admin API and Shiprocket shipping.

## Quick start
    npm install
    cp .env.example .env          # fill it in (see docs/DEPLOY.md)
    npm run hash-password -- "a long admin password"   # paste into ADMIN_PASSWORD_HASH
    npm run seed                  # adds the 20 starter products (never overwrites existing ones)
    npm test                      # no database or network needed
    npm start

## How it keeps money and stock safe
- **Prices are never trusted from the browser.** The storefront sends product ids, variants and quantities; totals and shipping (free from ₹999, else ₹60) are computed here.
- **No overselling:** stock is reserved with a conditional database update (`stock >= qty`), and rolled back if any item in the cart fails.
- **Razorpay:** the server creates the order; the browser result is accepted only after the HMAC signature is verified. The webhook (raw-body signature check, duplicate-event protection) is a second path to the same idempotent "mark paid" step, so a customer who closes the tab after paying still gets their order. Paid amount must equal the order total or the order is flagged.
- **Unpaid online orders** are cancelled after 30 minutes and their stock returned. A payment that arrives after that is flagged `refund_pending` for you to refund.
- **No automatic refunds.** Cancelling a paid order flags it; you refund in the Razorpay dashboard, then call `POST /api/admin/orders/:id/refund-done`.
- **Mode guards:** the server will not start if `RAZORPAY_MODE` and the key prefix (`rzp_test_` / `rzp_live_`) disagree. Shiprocket booking is dry-run unless `SHIPROCKET_MODE=live` **and** `SHIPROCKET_ALLOW_LIVE=yes`.
- Helmet, CORS allow-list, rate limits, request size limits, JWT admin login (bcrypt hash in env; 12h token).

## API
Public (used by the storefront)
| | |
|---|---|
| `GET /api/products` | active products with live price/stock |
| `POST /api/orders` | `{customer:{name,phone,email},address,pincode,paymentMethod:'COD'\|'ONLINE',items:[{productId,variant,note,quantity}]}` → `{order}` (+ `razorpay` for ONLINE) |
| `POST /api/payments/verify` | `{orderId,razorpay_order_id,razorpay_payment_id,razorpay_signature}` → `{order}` |
| `GET /api/orders/track?id=&phone=` | needs both; returns status, history, courier events. No address/email/payment ids. |

Webhooks: `POST /api/webhooks/razorpay` (header `X-Razorpay-Signature`), `POST /api/webhooks/shiprocket` (header `x-api-key`).

Admin (`Authorization: Bearer <token>` from `POST /api/admin/login {email,password}`)
`GET /api/admin/stats` · `GET /api/admin/orders?status=&needsRefund=1` · `GET /api/admin/orders/:id` ·
`PATCH /api/admin/orders/:id/status {status}` · `POST /api/admin/orders/:id/ship {city,state,weightKg?,length?,breadth?,height?}` ·
`POST /api/admin/orders/:id/refund-done` · `GET /api/admin/products` · `PATCH /api/admin/products/:id {price,mrp,stock,weightKg,active,name,...}`

Order statuses only move forward: Pending Payment → Placed → Packed → Shipped → Delivered (cancel allowed until Shipped).

## What has and hasn't been tested
- **Tested (36 unit tests, `npm test`):** pricing, validation, Razorpay signature checks, order/payment/webhook/expiry/cancel/courier logic against an in-memory database stand-in, config safety guards, Shiprocket payload building and booking logic. The storefront was also driven end to end against the real order service.
- **NOT tested yet:** the Express routes (`src/app.js`), the MongoDB layer (`src/repos/mongoRepos.js`, `src/models`), real Razorpay calls, real Shiprocket calls. The dependencies could not be installed where this was written. Run through `docs/LAUNCH-CHECKLIST.md` in test mode before taking real orders.
- **Shiprocket field names** (`awb_code`, `shipment_id`, webhook `current_status`, how the COD amount is read) follow the public docs but must be confirmed against your account.

## Not included
Customer accounts (the storefront's "Sign in" is still browser-only), image uploads, a returns workflow, an admin web UI (admin is API-only for now), automated refunds.

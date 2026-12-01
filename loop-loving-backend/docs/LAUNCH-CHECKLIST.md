# Launch checklist (do these in TEST mode first)

## Setup
- [ ] `npm test` passes on your machine
- [ ] API deployed; `/health` ok; `/api/products` returns the catalogue
- [ ] Storefront `LL_API_URL` points at the API; browser console shows no CORS errors
- [ ] **Product prices, stock and descriptions reviewed** (seed values are placeholders)
- [ ] Admin login works; default/weak passwords not used; `.env` is not in git

## Orders (the routes and database layer have never run, so test every line)
- [ ] COD order placed → appears in `GET /api/admin/orders`; stock dropped by the quantity
- [ ] Ordering more than the stock is refused with a clear message
- [ ] Two phones ordering the last item at once → only one succeeds
- [ ] Order under ₹999 charges ₹60 shipping; ₹999+ is free
- [ ] Track order works with the right phone; fails with a wrong phone

## Razorpay (test mode)
- [ ] Online order → Razorpay window opens → pay with a test card/UPI → order becomes Placed and paid
- [ ] Close the payment window → order stays Pending Payment, then is cancelled after 30 min and stock returns
- [ ] Pay, then close the tab before the page confirms → webhook still marks it paid (check Razorpay webhook delivery log shows 200)
- [ ] Failed test payment → order not marked paid
- [ ] Cancel a paid order → appears under `needsRefund=1`; refund it in the Razorpay dashboard; call `refund-done`

## Shipping
- [ ] Mark an order Packed → `POST …/ship` in dry-run returns a sensible payload
- [ ] In Shiprocket sandbox/account: confirm field names (`shipment_id`, `awb_code`), that COD amount is read from `sub_total`, and the webhook payload fields
- [ ] Only then: `SHIPROCKET_MODE=live` + `SHIPROCKET_ALLOW_LIVE=yes`, book ONE real test parcel

## Before real customers
- [ ] Razorpay KYC done; live keys + live webhook configured; `RAZORPAY_MODE=live`
- [ ] Place and refund one small real payment yourself
- [ ] Paid hosting (no cold starts), MongoDB backups on, an alert on API errors
- [ ] Privacy policy, shipping/returns/refund policy pages on the site (Razorpay requires them)

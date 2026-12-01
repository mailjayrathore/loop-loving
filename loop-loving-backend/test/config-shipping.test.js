const test = require('node:test'), assert = require('node:assert/strict');
const { load } = require('../src/config');
const { buildOrderPayload, parseAwb, createShiprocket } = require('../src/lib/shiprocket');
const { createShippingService } = require('../src/services/shippingService');
const { ApiError } = require('../src/lib/errors');

const env = { MONGODB_URI: 'mongodb://x', JWT_SECRET: 'x'.repeat(40), ADMIN_EMAIL: 'A@B.com', ADMIN_PASSWORD_HASH: 'h', ALLOWED_ORIGINS: 'https://a.com',
  RAZORPAY_KEY_ID: 'rzp_test_abc', RAZORPAY_KEY_SECRET: 's', RAZORPAY_WEBHOOK_SECRET: 'w' };
test('config: valid test setup loads, shipping defaults to dry-run', () => {
  const c = load(env); assert.equal(c.razorpay.mode, 'test'); assert.equal(c.shiprocket.mode, 'dry_run'); assert.equal(c.admin.email, 'a@b.com');
});
test('config: Razorpay mode guard blocks test key in live mode and live key in test mode', () => {
  assert.throws(() => load({ ...env, RAZORPAY_MODE: 'live' }), /does not match/);
  assert.throws(() => load({ ...env, RAZORPAY_KEY_ID: 'rzp_live_abc' }), /does not match/);
  assert.doesNotThrow(() => load({ ...env, RAZORPAY_MODE: 'live', RAZORPAY_KEY_ID: 'rzp_live_abc' }));
});
test('config: missing/weak settings are refused', () => {
  assert.throws(() => load({ ...env, JWT_SECRET: 'short' }), /32 characters/);
  assert.throws(() => load({ ...env, ALLOWED_ORIGINS: '' }), /ALLOWED_ORIGINS/);
  assert.throws(() => load({ ...env, MONGODB_URI: '' }), /MONGODB_URI/);
  assert.throws(() => load({ ...env, SHIPROCKET_MODE: 'live', SHIPROCKET_ALLOW_LIVE: 'yes' }), /SHIPROCKET_EMAIL/);
});
test('shiprocket is only live with BOTH switches', () => {
  assert.equal(createShiprocket({ mode: 'live', allowLive: false }).live, false);
  assert.equal(createShiprocket({ mode: 'dry_run', allowLive: true }).live, false);
  assert.equal(createShiprocket({ mode: 'live', allowLive: true }).live, true);
});

const order = (o = {}) => ({ id: 'LL-ABC234', customerName: 'Asha Rao', phone: '9876543210', email: '', address: '12 MG Road', pincode: '302001', paymentMethod: 'COD', status: 'Packed', subtotal: 498, total: 558, createdAt: new Date('2026-12-01T10:00:00Z'), items: [{ productId: 'k1', name: 'Keychain', quantity: 2, price: 249 }], ...o });
test('shiprocket payload: COD vs prepaid amounts and fields', () => {
  const p = buildOrderPayload(order(), { city: 'Jaipur', state: 'Rajasthan' }, 'Primary');
  assert.equal(p.payment_method, 'COD'); assert.equal(p.sub_total, 558); assert.equal(p.billing_last_name, 'Rao'); assert.equal(p.order_items[0].units, 2); assert.equal(p.pickup_location, 'Primary');
  assert.equal(buildOrderPayload(order({ paymentMethod: 'ONLINE' }), { city: 'a', state: 'b' }, 'P').payment_method, 'Prepaid');
});
test('parseAwb is strict', () => {
  assert.deepEqual(parseAwb({ response: { data: { awb_code: 123, courier_name: 'X' } } }), { awb: '123', courier: 'X' });
  assert.equal(parseAwb({ response: { data: {} } }), null); assert.equal(parseAwb(null), null);
});

function svcWith(o, live) {
  const store = { o: structuredClone(o) }, calls = [];
  const repos = { orders: { async findById() { return structuredClone(store.o); }, async update(id, f) { for (const [k, v] of Object.entries(f)) { const [a, b] = k.split('.'); if (b) { store.o[a] = store.o[a] || {}; store.o[a][b] = v; } else store.o[k] = v; } } } };
  const shiprocket = { live, pickupLocation: 'Primary',
    async createOrder(p) { calls.push('create'); return { order_id: 1, shipment_id: 99 }; },
    async assignAwb(id) { calls.push('awb'); return shiprocket.awbRes || { response: { data: { awb_code: 'AWB9', courier_name: 'Delhivery' } } }; } };
  return { svc: createShippingService({ repos, shiprocket }), store, calls, shiprocket };
}
test('booking: dry-run books nothing and saves nothing', async () => {
  const { svc, store, calls } = svcWith(order(), false);
  const r = await svc.book('LL-ABC234', { city: 'Jaipur', state: 'Rajasthan' });
  assert.equal(r.dryRun, true); assert.deepEqual(calls, []); assert.equal(store.o.shipment, undefined);
});
test('booking: only Packed orders, needs city/state, never twice', async () => {
  await assert.rejects(svcWith(order({ status: 'Placed' }), true).svc.book('x', { city: 'a', state: 'b' }), { code: 'NOT_PACKED' });
  await assert.rejects(svcWith(order(), true).svc.book('x', { city: 'a' }), { status: 400 });
  await assert.rejects(svcWith(order({ shipment: { awb: 'A' } }), true).svc.book('x', { city: 'a', state: 'b' }), { code: 'ALREADY_BOOKED' });
});
test('booking: live happy path stores awb; a retry after a missing AWB resumes without a duplicate order', async () => {
  const a = svcWith(order(), true); const r = await a.svc.book('x', { city: 'Jaipur', state: 'Rajasthan' });
  assert.equal(r.awb, 'AWB9'); assert.deepEqual(a.calls, ['create', 'awb']); assert.equal(a.store.o.shipment.awb, 'AWB9');
  const b = svcWith(order(), true); b.shiprocket.awbRes = { response: { data: {} } };
  await assert.rejects(b.svc.book('x', { city: 'a', state: 'b' }), { code: 'NO_AWB' });
  b.shiprocket.awbRes = null; await b.svc.book('x', { city: 'a', state: 'b' });
  assert.deepEqual(b.calls, ['create', 'awb', 'awb']);   // create ran once
});

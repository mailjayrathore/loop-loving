const test = require('node:test'), assert = require('node:assert/strict');
const { setup, body, sign } = require('./helpers');
const item = (productId, quantity = 1, extra = {}) => ({ productId, quantity, ...extra });

test('COD order: server prices, shipping, stock reserved', async () => {
  const { svc, repos } = setup();
  const { order } = await svc.createOrder(body([item('k1', 2)]));
  assert.equal(order.status, 'Placed'); assert.equal(order.subtotal, 498); assert.equal(order.shipping, 60); assert.equal(order.total, 558);
  assert.equal(order.paid, false); assert.equal(repos._P.get('k1').stock, 13);
});
test('client-supplied prices/totals are ignored', async () => {
  const { svc } = setup();
  const { order } = await svc.createOrder(body([{ ...item('k1'), price: 1, total: 1 }], { total: 1, subtotal: 1 }));
  assert.equal(order.total, 249 + 60);
});
test('unknown product / bad variant rejected, stock untouched', async () => {
  const { svc, repos } = setup();
  await assert.rejects(svc.createOrder(body([item('nope')])), { code: 'UNKNOWN_PRODUCT' });
  await assert.rejects(svc.createOrder(body([item('k1', 1, { variant: 'Huge' })])), { code: 'BAD_VARIANT' });
  assert.equal(repos._P.get('k1').stock, 15);
});
test('last item cannot be oversold (two simultaneous orders)', async () => {
  const { svc, repos } = setup();
  const r = await Promise.allSettled([svc.createOrder(body([item('b1')])), svc.createOrder(body([item('b1')]))]);
  assert.equal(r.filter((x) => x.status === 'fulfilled').length, 1);
  assert.equal(r.find((x) => x.status === 'rejected').reason.code, 'OUT_OF_STOCK');
  assert.equal(repos._P.get('b1').stock, 0);
});
test('partial reservation failure rolls back earlier items', async () => {
  const { svc, repos } = setup();
  await assert.rejects(svc.createOrder(body([item('k1', 3), item('b1', 2)])), { code: 'OUT_OF_STOCK' });
  assert.equal(repos._P.get('k1').stock, 15); assert.equal(repos._P.get('b1').stock, 1);
});
test('same product in two variants counts quantities together', async () => {
  const { svc, repos } = setup();
  await svc.createOrder(body([item('g1', 3), item('g1', 4, { variant: 'Large' })]));
  assert.equal(repos._P.get('g1').stock, 0);
  await assert.rejects(svc.createOrder(body([item('g1', 1)])), { code: 'OUT_OF_STOCK' });
});

const online = async (s, items = [item('k1')]) => {
  const r = await s.svc.createOrder(body(items, { paymentMethod: 'ONLINE' }));
  return r;
};
test('online order: pending, Razorpay amount in paise comes from server total', async () => {
  const s = setup(); const r = await online(s);
  assert.equal(r.order.status, 'Pending Payment'); assert.equal(r.razorpay.amount, 30900); assert.equal(s.rzCalls[0].amountPaise, 30900);
  assert.equal(r.razorpay.keyId, 'rzp_test_x');
});
test('verify payment: valid signature marks paid and places order; replays are harmless', async () => {
  const s = setup(); const r = await online(s);
  const args = { orderId: r.order.id, razorpay_order_id: r.razorpay.orderId, razorpay_payment_id: 'pay_1', razorpay_signature: sign(r.razorpay.orderId, 'pay_1') };
  const v = await s.svc.verifyPayment(args); assert.equal(v.order.status, 'Placed'); assert.equal(v.order.paid, true);
  const again = await s.svc.verifyPayment(args); assert.equal(again.order.status, 'Placed');
  assert.equal(s.repos._O.get(r.order.id).history.filter((h) => h.status === 'Placed').length, 1);
});
test('verify payment: bad signature, wrong order, other payment id all rejected', async () => {
  const s = setup(); const r = await online(s), r2 = await online(s);
  const ok = { orderId: r.order.id, razorpay_order_id: r.razorpay.orderId, razorpay_payment_id: 'pay_1' };
  await assert.rejects(s.svc.verifyPayment({ ...ok, razorpay_signature: 'bad' }), { code: 'BAD_SIGNATURE' });
  await assert.rejects(s.svc.verifyPayment({ ...ok, razorpay_order_id: r2.razorpay.orderId, razorpay_signature: sign(r2.razorpay.orderId, 'pay_1') }), { code: 'BAD_PAYMENT' });
  assert.equal(s.repos._O.get(r.order.id).paymentStatus, 'unpaid');
  const cod = await s.svc.createOrder(body([item('k1')]));
  await assert.rejects(s.svc.verifyPayment({ orderId: cod.order.id, razorpay_order_id: 'x', razorpay_payment_id: 'p', razorpay_signature: sign('x', 'p') }), { code: 'BAD_PAYMENT' });
});
test('Razorpay failure cancels the order and returns the stock', async () => {
  const s = setup({ rzFail: true });
  await assert.rejects(online(s, [item('k1', 2)]), { code: 'GATEWAY' });
  assert.equal(s.repos._P.get('k1').stock, 15);
  assert.equal([...s.repos._O.values()][0].status, 'Cancelled');
});

const rzEvent = (orderId, amount, id = 'pay_9') => ({ event: 'payment.captured', payload: { payment: { entity: { id, order_id: orderId, amount } } } });
test('webhook: marks paid, duplicate event id ignored, and does not double-process', async () => {
  const s = setup(); const r = await online(s);
  assert.deepEqual(await s.svc.handleRazorpayEvent(rzEvent(r.razorpay.orderId, 30900), 'evt1'), { ok: true });
  assert.deepEqual(await s.svc.handleRazorpayEvent(rzEvent(r.razorpay.orderId, 30900), 'evt1'), { duplicate: true });
  assert.deepEqual(await s.svc.handleRazorpayEvent(rzEvent(r.razorpay.orderId, 30900), 'evt2'), { ok: true });   // new event, same payment
  assert.equal(s.repos._O.get(r.order.id).history.filter((h) => h.status === 'Placed').length, 1);
});
test('webhook after browser verify is a no-op; unrelated events ignored', async () => {
  const s = setup(); const r = await online(s);
  await s.svc.verifyPayment({ orderId: r.order.id, razorpay_order_id: r.razorpay.orderId, razorpay_payment_id: 'pay_9', razorpay_signature: sign(r.razorpay.orderId, 'pay_9') });
  assert.deepEqual(await s.svc.handleRazorpayEvent(rzEvent(r.razorpay.orderId, 30900), 'e'), { ok: true });
  assert.deepEqual(await s.svc.handleRazorpayEvent({ event: 'refund.created', payload: {} }, 'e2'), { ignored: 'refund.created' });
  assert.deepEqual(await s.svc.handleRazorpayEvent(rzEvent('order_unknown', 100), 'e3'), { ignored: 'unknown order' });
});
test('webhook amount mismatch is flagged, order stays unpaid', async () => {
  const s = setup(); const r = await online(s);
  assert.deepEqual(await s.svc.handleRazorpayEvent(rzEvent(r.razorpay.orderId, 100), 'e'), { flagged: 'AMOUNT_MISMATCH' });
  const o = s.repos._O.get(r.order.id); assert.equal(o.paymentStatus, 'unpaid'); assert.match(o.flag, /mismatch/i);
});
test('unpaid online orders expire and release stock; late payment is flagged for refund', async () => {
  const s = setup(); const r = await online(s, [item('k1', 2)]);
  assert.equal(await s.svc.expireUnpaid(), 0); s.advance(31 * 60000);
  assert.equal(await s.svc.expireUnpaid(), 1); assert.equal(s.repos._P.get('k1').stock, 15);
  assert.equal(s.repos._O.get(r.order.id).status, 'Cancelled');
  assert.equal(await s.svc.expireUnpaid(), 0);
  await assert.rejects(s.svc.verifyPayment({ orderId: r.order.id, razorpay_order_id: r.razorpay.orderId, razorpay_payment_id: 'pay_L', razorpay_signature: sign(r.razorpay.orderId, 'pay_L') }), { code: 'LATE_PAYMENT' });
  const o = s.repos._O.get(r.order.id); assert.equal(o.refundStatus, 'refund_pending'); assert.equal(o.status, 'Cancelled');
});

test('tracking needs both id and the right phone', async () => {
  const s = setup(); const { order } = await s.svc.createOrder(body([item('k1')]));
  assert.equal((await s.svc.track(order.id.toLowerCase(), '9876543210')).order.id, order.id);
  await assert.rejects(s.svc.track(order.id, '9999999999'), { status: 404 });
  await assert.rejects(s.svc.track('LL-NOPE', '9876543210'), { status: 404 });
  const pub = JSON.stringify((await s.svc.track(order.id, '9876543210')).order);
  assert.ok(!/address|pincode|email|razorpay|paymentId/i.test(pub), 'public order must not leak private fields');
});

test('admin: valid flow, COD delivered becomes paid, invalid jumps refused', async () => {
  const s = setup(); const { order } = await s.svc.createOrder(body([item('k1')]));
  await assert.rejects(s.svc.setStatus(order.id, 'Delivered'), { code: 'BAD_TRANSITION' });
  await s.svc.setStatus(order.id, 'Packed'); await s.svc.setStatus(order.id, 'Shipped');
  await assert.rejects(s.svc.setStatus(order.id, 'Cancelled'), { code: 'BAD_TRANSITION' });
  await s.svc.setStatus(order.id, 'Delivered');
  assert.equal(s.repos._O.get(order.id).paymentStatus, 'paid');
});
test('admin cancel returns stock once; paid online order flagged for refund', async () => {
  const s = setup(); const { order } = await s.svc.createOrder(body([item('k1', 2)]));
  await s.svc.setStatus(order.id, 'Cancelled'); assert.equal(s.repos._P.get('k1').stock, 15);
  await assert.rejects(s.svc.setStatus(order.id, 'Cancelled'), { code: 'BAD_TRANSITION' }); assert.equal(s.repos._P.get('k1').stock, 15);
  const r = await online(s); await s.svc.verifyPayment({ orderId: r.order.id, razorpay_order_id: r.razorpay.orderId, razorpay_payment_id: 'p', razorpay_signature: sign(r.razorpay.orderId, 'p') });
  await s.svc.setStatus(r.order.id, 'Cancelled'); assert.equal(s.repos._O.get(r.order.id).refundStatus, 'refund_pending');
});
test('courier updates only move orders forward and never resurrect cancelled ones', async () => {
  const s = setup(); const { order } = await s.svc.createOrder(body([item('k1')]));
  s.repos._O.get(order.id).shipment = { awb: 'AWB1', events: [] };
  await s.svc.setStatus(order.id, 'Packed');
  assert.deepEqual(await s.svc.applyCourierUpdate({ awb: 'AWB1', statusText: 'Picked Up' }), { moved: 'Shipped' });
  assert.deepEqual(await s.svc.applyCourierUpdate({ awb: 'AWB1', statusText: 'In Transit' }), { recorded: true });
  assert.deepEqual(await s.svc.applyCourierUpdate({ awb: 'AWB1', statusText: 'RTO Initiated' }), { recorded: true });
  assert.equal(s.repos._O.get(order.id).status, 'Shipped');
  assert.deepEqual(await s.svc.applyCourierUpdate({ awb: 'AWB1', statusText: 'Delivered' }), { moved: 'Delivered' });
  assert.equal(s.repos._O.get(order.id).paymentStatus, 'paid');
  assert.deepEqual(await s.svc.applyCourierUpdate({ awb: 'AWB1', statusText: 'In Transit' }), { recorded: true });
  assert.equal(s.repos._O.get(order.id).status, 'Delivered');
  assert.deepEqual(await s.svc.applyCourierUpdate({ awb: 'NOPE', statusText: 'Delivered' }), { ignored: 'unknown awb' });
});

test('webhook that crashes is NOT recorded, so the retry is processed', async () => {
  const s = setup(); const r = await online(s);
  const real = s.repos.orders.markPaid; let boom = true;
  s.repos.orders.markPaid = async (...a) => { if (boom) { boom = false; throw new Error('db down'); } return real(...a); };
  await assert.rejects(s.svc.handleRazorpayEvent(rzEvent(r.razorpay.orderId, 30900), 'evtX'), /db down/);
  assert.deepEqual(await s.svc.handleRazorpayEvent(rzEvent(r.razorpay.orderId, 30900), 'evtX'), { ok: true });
  assert.equal(s.repos._O.get(r.order.id).status, 'Placed');
});

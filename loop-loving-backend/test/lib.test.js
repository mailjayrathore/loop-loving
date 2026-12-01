const test = require('node:test'), assert = require('node:assert/strict'), crypto = require('crypto');
const { computeTotals, toPaise } = require('../src/lib/pricing');
const { validateOrderInput } = require('../src/lib/validate');
const rz = require('../src/lib/razorpay');
const { canTransition, mapCourierStatus, courierMayMove } = require('../src/lib/orderState');
const { newOrderId } = require('../src/lib/ids');

test('shipping: free from ₹999, else ₹60', () => {
  assert.deepEqual(computeTotals([{ price: 249, quantity: 2 }]), { subtotal: 498, shipping: 60, total: 558 });
  assert.equal(computeTotals([{ price: 999, quantity: 1 }]).shipping, 0);
  assert.equal(computeTotals([{ price: 998, quantity: 1 }]).shipping, 60);
  assert.equal(toPaise(558), 55800);
});
const good = { customer: { name: 'Asha', phone: '9876543210' }, address: '12 MG Road', pincode: '302001', paymentMethod: 'COD', items: [{ productId: 'k1', quantity: 1 }] };
test('validation accepts a good order and defaults variant', () => {
  const v = validateOrderInput(good); assert.equal(v.items[0].variant, 'Standard'); assert.equal(v.phone, '9876543210');
});
test('validation rejects bad input', () => {
  const bad = (o) => assert.throws(() => validateOrderInput({ ...good, ...o }), { status: 400 });
  bad({ customer: { name: 'A', phone: '9876543210' } }); bad({ customer: { name: 'Asha', phone: '12345' } });
  bad({ pincode: '012345' }); bad({ pincode: '30200' }); bad({ paymentMethod: 'CASH' }); bad({ items: [] });
  bad({ items: [{ productId: 'k1', quantity: 0 }] }); bad({ items: [{ productId: 'k1', quantity: 1.5 }] }); bad({ items: [{ productId: 'k1', quantity: 11 }] });
  bad({ items: [{ productId: 'k1', quantity: 1, note: 'x'.repeat(201) }] });
  assert.throws(() => validateOrderInput(null), { status: 400 });
});
test('razorpay payment signature', () => {
  const sig = crypto.createHmac('sha256', 's').update('order_1|pay_1').digest('hex');
  assert.ok(rz.verifyPaymentSignature({ orderId: 'order_1', paymentId: 'pay_1', signature: sig, secret: 's' }));
  assert.ok(!rz.verifyPaymentSignature({ orderId: 'order_1', paymentId: 'pay_2', signature: sig, secret: 's' }));
  assert.ok(!rz.verifyPaymentSignature({ orderId: 'order_1', paymentId: 'pay_1', signature: 'x', secret: 's' }));
  assert.ok(!rz.verifyPaymentSignature({ orderId: 'order_1', paymentId: 'pay_1', signature: undefined, secret: 's' }));
});
test('razorpay webhook signature uses raw body', () => {
  const raw = Buffer.from('{"event":"payment.captured"}'), sig = crypto.createHmac('sha256', 'w').update(raw).digest('hex');
  assert.ok(rz.verifyWebhookSignature(raw, sig, 'w'));
  assert.ok(!rz.verifyWebhookSignature(Buffer.from('{"event":"payment.captured" }'), sig, 'w'));
  assert.ok(!rz.verifyWebhookSignature(raw, sig, ''));
});
test('order state machine', () => {
  assert.ok(canTransition('Placed', 'Packed')); assert.ok(canTransition('Packed', 'Cancelled'));
  assert.ok(!canTransition('Shipped', 'Cancelled')); assert.ok(!canTransition('Delivered', 'Placed')); assert.ok(!canTransition('Cancelled', 'Placed'));
});
test('courier status mapping is conservative and forward-only', () => {
  assert.equal(mapCourierStatus('Delivered'), 'Delivered'); assert.equal(mapCourierStatus('OUT FOR DELIVERY'), 'Shipped');
  assert.equal(mapCourierStatus('In Transit'), 'Shipped'); assert.equal(mapCourierStatus('Picked Up'), 'Shipped');
  for (const s of ['RTO Initiated', 'Undelivered', 'Lost', 'Cancelled', '', 'weird']) assert.equal(mapCourierStatus(s), null, s);
  assert.ok(courierMayMove('Packed', 'Shipped')); assert.ok(!courierMayMove('Delivered', 'Shipped'));
  assert.ok(!courierMayMove('Cancelled', 'Shipped')); assert.ok(!courierMayMove('Pending Payment', 'Shipped')); assert.ok(!courierMayMove('Shipped', null));
});
test('order ids look right and differ', () => {
  const a = newOrderId(), b = newOrderId(); assert.match(a, /^LL-[A-Z2-9]{6}$/); assert.notEqual(a, b);
});

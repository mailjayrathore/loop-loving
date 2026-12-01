const crypto = require('crypto');

const safeEqual = (a, b) => {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
const hmac = (secret, data) => crypto.createHmac('sha256', secret).update(data).digest('hex');

// Checkout callback: HMAC_SHA256(order_id + "|" + payment_id, key_secret)
const verifyPaymentSignature = ({ orderId, paymentId, signature, secret }) =>
  !!(orderId && paymentId && signature && secret) && safeEqual(hmac(secret, `${orderId}|${paymentId}`), signature);

// Webhook: HMAC_SHA256(raw request body, webhook_secret) in X-Razorpay-Signature. Must use the RAW bytes.
const verifyWebhookSignature = (rawBody, signature, secret) =>
  !!(rawBody && signature && secret) && safeEqual(hmac(secret, rawBody), signature);

// Minimal REST client (no SDK needed). Only creates orders; it never captures, refunds or moves money.
function createClient({ keyId, keySecret, fetchImpl = fetch, timeoutMs = 10000 }) {
  return {
    keyId,
    async createOrder({ amountPaise, receipt, notes }) {
      const res = await fetchImpl('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64') },
        body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt, notes }),
        signal: AbortSignal.timeout(timeoutMs),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.id) throw new Error('Razorpay order creation failed: ' + (data.error && data.error.description || res.status));
      return data;
    },
  };
}
module.exports = { verifyPaymentSignature, verifyWebhookSignature, createClient, safeEqual };

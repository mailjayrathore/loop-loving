const { ApiError } = require('./errors');
const BASE = 'https://apiv2.shiprocket.in/v1/external';

// Shiprocket client. SAFE BY DEFAULT: nothing that books, schedules or changes a shipment can run unless
// SHIPROCKET_MODE=live AND SHIPROCKET_ALLOW_LIVE=yes. Otherwise callers get a dry-run preview.
// NOTE: endpoints/field names below follow Shiprocket's public API docs but have NOT been run against
// a real account – verify each call in your Shiprocket sandbox/account before going live.
function createShiprocket({ email, password, mode, allowLive, pickupLocation, fetchImpl = fetch, timeoutMs = 15000 }) {
  const live = mode === 'live' && allowLive === true;
  let token = null, tokenAt = 0;
  const login = async () => {
    const r = await fetchImpl(`${BASE}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }), signal: AbortSignal.timeout(timeoutMs) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.token) throw new ApiError(502, 'Shipping provider login failed', 'SHIPROCKET_AUTH');
    token = d.token; tokenAt = Date.now(); return token;
  };
  const getToken = async () => (token && Date.now() - tokenAt < 9 * 24 * 3600 * 1000 ? token : login());   // tokens last 240h
  async function call(method, path, body, retried = false) {
    const r = await fetchImpl(BASE + path, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (await getToken()) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(timeoutMs) });
    if (r.status === 401 && !retried) { token = null; return call(method, path, body, true); }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new ApiError(502, 'Shipping provider error: ' + (d.message || r.status), 'SHIPROCKET');
    return d;
  }
  return {
    live, pickupLocation,
    createOrder: (payload) => call('POST', '/orders/create/adhoc', payload),
    assignAwb: (shipmentId) => call('POST', '/courier/assign/awb', { shipment_id: shipmentId }),
    // Read-only check; allowed when credentials exist even in dry_run so the admin can preview rates.
    serviceability: ({ pickupPin, deliveryPin, weightKg, cod }) => call('GET', `/courier/serviceability/?pickup_postcode=${pickupPin}&delivery_postcode=${deliveryPin}&weight=${weightKg}&cod=${cod ? 1 : 0}`),
  };
}

function buildOrderPayload(order, { city, state, weightKg = 0.5, length = 15, breadth = 12, height = 8 }, pickupLocation) {
  const [first, ...rest] = order.customerName.split(' ');
  return {
    order_id: order.id, order_date: new Date(order.createdAt).toISOString().slice(0, 16).replace('T', ' '),
    pickup_location: pickupLocation,
    billing_customer_name: first, billing_last_name: rest.join(' '), billing_address: order.address, billing_city: city, billing_pincode: order.pincode,
    billing_state: state, billing_country: 'India', billing_email: order.email || 'noreply@example.com', billing_phone: order.phone, shipping_is_billing: true,
    order_items: order.items.map((i) => ({ name: i.name, sku: i.productId, units: i.quantity, selling_price: i.price })),
    payment_method: order.paymentMethod === 'COD' ? 'COD' : 'Prepaid',
    sub_total: order.paymentMethod === 'COD' ? order.total : order.subtotal,   // for COD this is the amount the courier collects – CONFIRM in sandbox
    length, breadth, height, weight: weightKg,
  };
}
const parseAwb = (d) => { const x = d && d.response && d.response.data; return x && x.awb_code ? { awb: String(x.awb_code), courier: x.courier_name || '' } : null; };

module.exports = { createShiprocket, buildOrderPayload, parseAwb };

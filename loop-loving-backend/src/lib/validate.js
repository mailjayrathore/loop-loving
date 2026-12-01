const { ApiError } = require('./errors');

const str = (v, min, max) => typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;

function validateOrderInput(b) {
  const errs = [];
  if (!b || typeof b !== 'object') throw new ApiError(400, 'Invalid request');
  const c = b.customer || {};
  if (!str(c.name, 2, 80)) errs.push('Enter your name');
  if (typeof c.phone !== 'string' || !/^\d{10}$/.test(c.phone.trim())) errs.push('Enter a 10-digit phone number');
  const email = typeof c.email === 'string' ? c.email.trim() : '';
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.push('Enter a valid email');
  if (!str(b.address, 5, 300)) errs.push('Enter your address');
  if (typeof b.pincode !== 'string' || !/^[1-9]\d{5}$/.test(b.pincode.trim())) errs.push('Enter a 6-digit pincode');
  if (!['COD', 'ONLINE'].includes(b.paymentMethod)) errs.push('Choose a payment method');
  if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > 20) errs.push('Your cart is empty or too large');
  else b.items.forEach((i) => {
    if (!i || !str(i.productId, 1, 40)) errs.push('Invalid product');
    else if (!Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 10) errs.push('Quantity must be between 1 and 10');
    if (i && i.variant != null && !str(String(i.variant), 1, 40)) errs.push('Invalid variant');
    if (i && i.note != null && String(i.note).length > 200) errs.push('Note is too long (max 200 characters)');
  });
  if (errs.length) throw new ApiError(400, errs[0], 'VALIDATION');
  return {
    customerName: c.name.trim(), phone: c.phone.trim(), email: email.toLowerCase(),
    address: b.address.trim(), pincode: b.pincode.trim(), paymentMethod: b.paymentMethod,
    items: b.items.map((i) => ({ productId: i.productId.trim(), variant: i.variant ? String(i.variant).trim() : 'Standard', note: i.note ? String(i.note).trim() : '', quantity: i.quantity })),
  };
}
module.exports = { validateOrderInput };

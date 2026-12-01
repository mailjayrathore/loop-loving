const STATUS = ['Pending Payment', 'Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
const NEXT = {
  'Pending Payment': ['Placed', 'Cancelled'],
  Placed: ['Packed', 'Cancelled'],
  Packed: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};
const canTransition = (from, to) => (NEXT[from] || []).includes(to);
const rank = (s) => STATUS.indexOf(s);

// Courier status text -> our status. Unknown text maps to null (ignored, never guessed).
function mapCourierStatus(text) {
  const t = String(text || '').trim().toUpperCase().replace(/[\s_-]+/g, ' ');
  if (!t) return null;
  if (/RTO|RETURN|UNDELIVERED|LOST|DAMAGED|CANCEL/.test(t)) return null;   // needs a human
  if (t === 'DELIVERED') return 'Delivered';
  if (/OUT FOR DELIVERY|IN TRANSIT|PICKED UP|SHIPPED|REACHED/.test(t)) return 'Shipped';
  return null;
}
// Courier updates may only move an order forward.
const courierMayMove = (from, to) => !!to && rank(to) > rank(from) && !['Cancelled', 'Pending Payment'].includes(from);

module.exports = { STATUS, canTransition, mapCourierStatus, courierMayMove };

// Prices are whole rupees. Everything the customer pays is computed here, never taken from the client.
const FREE_SHIPPING_MIN = 999;
const SHIPPING_FEE = 60;

function computeTotals(lines) {
  const subtotal = lines.reduce((a, l) => a + l.price * l.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
  return { subtotal, shipping, total: subtotal + shipping };
}
const toPaise = (rupees) => Math.round(rupees * 100);

module.exports = { computeTotals, toPaise, FREE_SHIPPING_MIN, SHIPPING_FEE };

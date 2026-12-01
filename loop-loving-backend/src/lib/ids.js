const crypto = require("crypto");
// LL-XXXXXX: unambiguous characters, ~1 billion combinations; uniqueness is also enforced by a DB index.
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function newOrderId() {
  const b = crypto.randomBytes(6);
  return "LL-" + [...b].map((x) => ALPHA[x % ALPHA.length]).join("");
}
module.exports = { newOrderId };

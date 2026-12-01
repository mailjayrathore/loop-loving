// Adds the starter catalogue. Existing products are NEVER modified, so re-running is safe.
// WARNING: prices, stock and descriptions are placeholders – review them (PATCH /api/admin/products/:id).
require("dotenv").config();
const mongoose = require("mongoose");
const { Product } = require("../src/models");
const items = require("./products.seed.json");
(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  let added = 0;
  for (const p of items) {
    const { photo, ...rest } = p;
    const r = await Product.updateOne(
      { id: p.id },
      { $setOnInsert: { ...rest, photo, active: true } },
      { upsert: true },
    );
    if (r.upsertedCount) added++;
  }
  console.log(
    `Seed done: ${added} added, ${items.length - added} already existed.`,
  );
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});

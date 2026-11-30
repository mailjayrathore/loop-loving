const { Product, Order, WebhookEvent } = require('../models');
const lean = (q) => q.lean();

function createMongoRepos() {
  return {
    products: {
      findByIds: (ids) => lean(Product.find({ id: { $in: ids } })),
      listActive: () => lean(Product.find({ active: { $ne: false } }).sort({ createdAt: 1 })),
      listAll: () => lean(Product.find().sort({ createdAt: 1 })),
      // Conditional decrement: succeeds only if enough stock is left. This is what prevents overselling.
      async reserveStock(id, q) { const r = await Product.updateOne({ id, active: { $ne: false }, stock: { $gte: q } }, { $inc: { stock: -q } }); return r.modifiedCount === 1; },
      async releaseStock(id, q) { await Product.updateOne({ id }, { $inc: { stock: q } }); },
      create: async (d) => (await Product.create(d)).toObject(),
      update: (id, f) => lean(Product.findOneAndUpdate({ id }, { $set: f }, { new: true, runValidators: true })),
    },
    orders: {
      async insert(d) {
        try { return (await Order.create(d)).toObject(); }
        catch (e) { if (e.code === 11000) { const x = new Error('duplicate id'); x.code = 'DUPLICATE_ID'; throw x; } throw e; }
      },
      findById: (id) => lean(Order.findOne({ id })),
      findByRazorpayOrderId: (r) => lean(Order.findOne({ razorpayOrderId: r })),
      findByAwb: (awb) => lean(Order.findOne({ 'shipment.awb': awb })),
      update: (id, f) => lean(Order.findOneAndUpdate({ id }, { $set: f }, { new: true })),
      markPaid: (id, { paymentId, at }) => lean(Order.findOneAndUpdate(
        { id, paymentStatus: 'unpaid', status: 'Pending Payment' },
        { $set: { paymentStatus: 'paid', paymentId, status: 'Placed', expiresAt: null }, $push: { history: { status: 'Placed', at } } }, { new: true })),
      transition: (id, from, to, at, extra = {}) => lean(Order.findOneAndUpdate(
        { id, status: from }, { $set: { ...extra, status: to }, $push: { history: { status: to, at } } }, { new: true })),
      async pushShipmentEvent(id, ev) { await Order.updateOne({ id }, { $push: { 'shipment.events': ev } }); },
      findExpired: (now) => lean(Order.find({ status: 'Pending Payment', paymentStatus: 'unpaid', expiresAt: { $lte: now } }).limit(100)),
      list: (filter = {}, limit = 100) => lean(Order.find(filter).sort({ createdAt: -1 }).limit(limit)),
      async stats() {
        const [byStatus, rev] = await Promise.all([
          Order.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
          Order.aggregate([{ $match: { paymentStatus: 'paid', status: { $ne: 'Cancelled' } } }, { $group: { _id: null, revenue: { $sum: '$total' }, n: { $sum: 1 } } }]),
        ]);
        return { byStatus: Object.fromEntries(byStatus.map((x) => [x._id, x.n])), paidRevenue: rev[0] ? rev[0].revenue : 0, paidOrders: rev[0] ? rev[0].n : 0 };
      },
    },
    webhookEvents: {
      async has(id) { return !!(await WebhookEvent.exists({ _id: id })); },
      async add(id) { try { await WebhookEvent.create({ _id: id }); } catch (e) { if (e.code !== 11000) throw e; } },
    },
  };
}
module.exports = { createMongoRepos };

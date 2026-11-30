const mongoose = require('mongoose');
const { Schema } = mongoose;

const Product = mongoose.model('Product', new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true }, category: String, description: String, photo: String,
  price: { type: Number, required: true, min: 0 }, mrp: Number,
  stock: { type: Number, required: true, min: 0 },
  variants: { type: [String], default: ['Standard'] },
  weightKg: { type: Number, default: 0.2 }, active: { type: Boolean, default: true },
}, { timestamps: true }));

const Order = mongoose.model('Order', new Schema({
  id: { type: String, required: true, unique: true },
  customerName: String, phone: { type: String, index: true }, email: String, address: String, pincode: String,
  paymentMethod: { type: String, enum: ['COD', 'ONLINE'] },
  items: [{ _id: false, productId: String, name: String, variant: String, note: String, quantity: Number, price: Number }],
  subtotal: Number, shipping: Number, total: Number,
  status: { type: String, index: true }, paymentStatus: String, paymentId: String, razorpayOrderId: { type: String, index: true, sparse: true },
  refundStatus: String, cancelReason: String, flag: String,
  history: [{ _id: false, status: String, at: Date }],
  expiresAt: Date, createdAt: Date,
  shipment: { shiprocketOrderId: String, shipmentId: String, awb: { type: String, index: true, sparse: true }, courier: String, trackingUrl: String,
    events: [{ _id: false, activity: String, location: String, at: Date }] },
}));

const WebhookEvent = mongoose.model('WebhookEvent', new Schema({ _id: String, at: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 30 } }));
module.exports = { Product, Order, WebhookEvent };

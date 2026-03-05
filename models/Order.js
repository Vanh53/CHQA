const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const OrderSchema = new Schema({
  orderID: {
    type: String,
    required: true,
    unique: true
  },
  customerID: {
    type: String,
    required: true,
    ref: 'Customer'
  },
  orderDate: {
    type: Date,
    default: Date.now
  },
  totalAmount: {
    type: Number,
    required: true
  },
  orderStatus: {
    type: String,
    required: true,
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
  },
  paymentMethod: {
    type: String
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded']
  },
  paymentDate: {
    type: Date
  },
  shippingAddress: {
    type: String
  },
  estimatedDeliveryDate: {
    type: Date
  },
  discount: {
    type: Number,
    default: 0
  },
  shippingFee: {
    type: Number,
    default: 0
  }
});


module.exports = mongoose.model('Order', OrderSchema);
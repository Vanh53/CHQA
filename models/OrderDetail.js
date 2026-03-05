const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const OrderDetailSchema = new Schema({
  orderDetailID: {
    type: String,
    required: true,
    unique: true
  },
  orderID: {
    type: String,
    required: true,
    ref: 'Order'
  },
  productID: {
    type: String,
    required: true,
    ref: 'Product'
  },
  quantity: {
    type: Number,
    required: true
  },
  priceAtPurchase: {
    type: Number,
    required: true
  }
});


module.exports = mongoose.model('OrderDetail', OrderDetailSchema);
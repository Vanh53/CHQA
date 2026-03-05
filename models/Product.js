const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const ProductSchema = new mongoose.Schema({
  productID: {
    type: String,
    required: true,
    unique: true
  },
  productName: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: null
  },
  price: {
    type: Number,
    required: true
  },
  stockQuantity: {
    type: Number,
    required: true,
    default: 0
  },
  imageURL: {
    type: String,
    required: true
  },
  categoryID: {
    type: String,
    required: true
  },
  colorID: {
    type: String,
    required: true
  },
  size: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', ProductSchema);
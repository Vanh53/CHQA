const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const PromotionProductSchema = new Schema({
  promotionProductID: {
    type: String,
    required: true,
    unique: true
  },
  promotionID: {
    type: String,
    required: true,
    ref: 'Promotion'
  },
  productID: {
    type: String,
    required: true,
    ref: 'Product'
  }
});

module.exports = mongoose.model('PromotionProduct', PromotionProductSchema);
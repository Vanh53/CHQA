const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const PromotionSchema = new Schema({
  promotionID: {
    type: String,
    required: true,
    unique: true
  },
  promotionName: {
    type: String,
    required: true
  },
  discountType: {
    type: String,
    required: true
  },
  discountValue: {
    type: Number,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  description: {
    type: String
  }
});

module.exports = mongoose.model('Promotion', PromotionSchema);
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const CategoryDetailSchema = new Schema({
  categoryDetailID: {
    type: String,
    required: true,
    unique: true
  },
  categoryID: {
    type: String,
    required: true,
    ref: 'Category'
  },
  productID: {
    type: String,
    required: true,
    ref: 'Product'
  }
});

module.exports = mongoose.model('CategoryDetail', CategoryDetailSchema);
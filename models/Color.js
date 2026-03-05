const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const ColorSchema = new Schema({
  colorID: {
    type: String,
    required: true,
    unique: true
  },
  colorName: {
    type: String,
    required: true
  },
  colorCode: {
    type: String
  }
});

module.exports = mongoose.model('Color', ColorSchema);
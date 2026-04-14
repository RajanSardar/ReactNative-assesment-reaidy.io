const mongoose = require('mongoose');

const StrokeSchema = new mongoose.Schema({
  path: String,
  color: String,
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Stroke', StrokeSchema);
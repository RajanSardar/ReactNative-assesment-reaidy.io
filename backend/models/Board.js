const mongoose = require('mongoose');

const boardSchema = new mongoose.Schema({
  roomId: { 
    type: String, 
    required: true, 
    unique: true
  },
  strokes: { 
    type: [String], 
    default: [] 
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Board', boardSchema);
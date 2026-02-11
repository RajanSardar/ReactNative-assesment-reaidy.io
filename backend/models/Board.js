const mongoose = require('mongoose');

const boardSchema = new mongoose.Schema({
  roomId: { 
    type: String, 
    required: true, 
    unique: true // Prevents Room 1 data from merging with Room 2
  },
  strokes: { 
    type: [String], 
    default: [] 
  }
}, { 
  timestamps: true // Provides the updatedAt field for the "Last Modified" display
});

module.exports = mongoose.model('Board', boardSchema);
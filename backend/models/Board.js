const mongoose = require('mongoose');

const BoardSchema = new mongoose.Schema({
    roomId: { type: String, required: true, unique: true },
    strokes: { type: Array, default: [] }, // Array of coordinate objects
    lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Board', BoardSchema);
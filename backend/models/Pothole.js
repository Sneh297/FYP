const mongoose = require('mongoose');

const PotholeSchema = new mongoose.Schema({
  imageUrl: {
    type: String,
    required: true
  },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  bbox: {
    x: Number,
    y: Number,
    width: Number,
    height: Number
  },
  areaPx: {
    type: Number,
    default: 0
  },
  confidence: {
    type: Number,
    default: 0
  },
  detected: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Pothole', PotholeSchema);

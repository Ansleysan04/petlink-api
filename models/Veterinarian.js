const mongoose = require('mongoose');

const veterinarianSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: String,
  phone: String,
  website: String,
  rating: Number,
  distance: Number,
  imageUrl: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Veterinarian', veterinarianSchema);
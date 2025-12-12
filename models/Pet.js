const mongoose = require('mongoose');

const petSchema = new mongoose.Schema({
  name: { type: String, required: true },
  species: String,
  breed: String,
  age: Number,
  location: String,
  description: String,
  personality: String,
  behavior: String,
  health: String,
  needs: String,
  ownerId: Number,
  photoUrl: String,
  isForAdoption: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Pet', petSchema);
const mongoose = require('mongoose');

const lostPetSchema = new mongoose.Schema({
  name: { type: String, required: true },
  species: String,
  breed: String,
  lastSeenLocation: String,
  lostDate: { type: Date, default: Date.now },
  contactPhone: String,
  description: String,
  photoUrl: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LostPet', lostPetSchema);
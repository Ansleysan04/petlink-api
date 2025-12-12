const express = require('express');
const router = express.Router();
const Pet = require('../models/Pet');
const multer = require('multer');
const { BlobServiceClient } = require('@azure/storage-blob');

const upload = multer({ storage: multer.memoryStorage() });

const blobServiceClient = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING);
const containerClient = blobServiceClient.getContainerClient('petlink-images');

async function uploadImage(file) {
  const blobName = `${Date.now()}-${file.originalname}`;
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);
  await blockBlobClient.uploadData(file.buffer);
  return blockBlobClient.url;
}

// CREATE
router.post('/', upload.single('photo'), async (req, res) => {
  try {
    let photoUrl = '';
    if (req.file) photoUrl = await uploadImage(req.file);

    const pet = new Pet({
      ...req.body,
      photoUrl,
      age: Number(req.body.age) || 0,
      ownerId: Number(req.body.ownerId) || 0,
    });
    await pet.save();
    res.status(201).json(pet);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// READ ALL (con filtro ?isForAdoption=true/false)
router.get('/', async (req, res) => {
  const pets = await Pet.find(req.query);
  res.json(pets);
});

// READ ONE
router.get('/:id', async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return res.status(404).json({ error: 'Mascota no encontrada' });
  res.json(pet);
});

// UPDATE
router.put('/:id', upload.single('photo'), async (req, res) => {
  try {
    let photoUrl = req.body.photoUrl;
    if (req.file) photoUrl = await uploadImage(req.file);

    const pet = await Pet.findByIdAndUpdate(
      req.params.id,
      { ...req.body, photoUrl, age: Number(req.body.age) || 0 },
      { new: true }
    );
    if (!pet) return res.status(404).json({ error: 'Mascota no encontrada' });
    res.json(pet);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE
router.delete('/:id', async (req, res) => {
  await Pet.findByIdAndDelete(req.params.id);
  res.json({ message: 'Mascota eliminada' });
});

module.exports = router;
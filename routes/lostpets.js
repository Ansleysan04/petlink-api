const express = require('express');
const router = express.Router();
const LostPet = require('../models/LostPet');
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

router.post('/', upload.single('photo'), async (req, res) => {
  try {
    let photoUrl = '';
    if (req.file) photoUrl = await uploadImage(req.file);

    const lostPet = new LostPet({
      ...req.body,
      photoUrl,
      lostDate: req.body.lostDate ? new Date(req.body.lostDate) : new Date(),
    });
    await lostPet.save();
    res.status(201).json(lostPet);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  const lostPets = await LostPet.find();
  res.json(lostPets);
});

router.get('/:id', async (req, res) => {
  const lostPet = await LostPet.findById(req.params.id);
  if (!lostPet) return res.status(404).json({ error: 'No encontrada' });
  res.json(lostPet);
});

router.put('/:id', upload.single('photo'), async (req, res) => {
  try {
    let photoUrl = req.body.photoUrl;
    if (req.file) photoUrl = await uploadImage(req.file);

    const lostPet = await LostPet.findByIdAndUpdate(
      req.params.id,
      { ...req.body, photoUrl },
      { new: true }
    );
    if (!lostPet) return res.status(404).json({ error: 'No encontrada' });
    res.json(lostPet);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  await LostPet.findByIdAndDelete(req.params.id);
  res.json({ message: 'Eliminada' });
});

module.exports = router;
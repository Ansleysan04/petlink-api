const express = require('express');
const router = express.Router();
const Veterinarian = require('../models/Veterinarian');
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

router.post('/', upload.single('image'), async (req, res) => {
  try {
    let imageUrl = '';
    if (req.file) imageUrl = await uploadImage(req.file);

    const vet = new Veterinarian({
      ...req.body,
      imageUrl,
      rating: Number(req.body.rating) || 0,
      distance: Number(req.body.distance) || 0,
    });
    await vet.save();
    res.status(201).json(vet);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  const vets = await Veterinarian.find();
  res.json(vets);
});

router.get('/:id', async (req, res) => {
  const vet = await Veterinarian.findById(req.params.id);
  if (!vet) return res.status(404).json({ error: 'No encontrado' });
  res.json(vet);
});

router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    let imageUrl = req.body.imageUrl;
    if (req.file) imageUrl = await uploadImage(req.file);

    const vet = await Veterinarian.findByIdAndUpdate(
      req.params.id,
      { ...req.body, imageUrl },
      { new: true }
    );
    if (!vet) return res.status(404).json({ error: 'No encontrado' });
    res.json(vet);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  await Veterinarian.findByIdAndDelete(req.params.id);
  res.json({ message: 'Eliminado' });
});

module.exports = router;
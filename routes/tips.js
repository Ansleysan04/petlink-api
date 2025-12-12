const express = require('express');
const router = express.Router();
const Tip = require('../models/Tip');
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

    const tip = new Tip({ ...req.body, photoUrl });
    await tip.save();
    res.status(201).json(tip);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  const tips = await Tip.find();
  res.json(tips);
});

router.get('/:id', async (req, res) => {
  const tip = await Tip.findById(req.params.id);
  if (!tip) return res.status(404).json({ error: 'No encontrado' });
  res.json(tip);
});

router.put('/:id', upload.single('photo'), async (req, res) => {
  try {
    let photoUrl = req.body.photoUrl;
    if (req.file) photoUrl = await uploadImage(req.file);

    const tip = await Tip.findByIdAndUpdate(req.params.id, { ...req.body, photoUrl }, { new: true });
    if (!tip) return res.status(404).json({ error: 'No encontrado' });
    res.json(tip);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  await Tip.findByIdAndDelete(req.params.id);
  res.json({ message: 'Eliminado' });
});

module.exports = router;
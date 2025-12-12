const express = require('express');
const router = express.Router();
const User = require('../models/user');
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

    const user = new User({
      ...req.body,
      photoUrl,
      birthDate: req.body.birthDate ? new Date(req.body.birthDate) : undefined,
    });
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  const users = await User.find();
  res.json(users);
});

router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json(user);
});

router.put('/:id', upload.single('photo'), async (req, res) => {
  try {
    let photoUrl = req.body.photoUrl;
    if (req.file) photoUrl = await uploadImage(req.file);

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { ...req.body, photoUrl },
      { new: true }
    );
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'Usuario eliminado' });
});

module.exports = router;
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Conexión a MongoDB (o Cosmos DB con API Mongo)
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB conectado'))
  .catch(err => console.error('Error al conectar a MongoDB:', err));

// Rutas
app.use('/api/pets', require('./routes/pets'));
app.use('/api/lost-pets', require('./routes/lostpets'));
app.use('/api/tips', require('./routes/tips'));
app.use('/api/veterinarians', require('./routes/veterinarians'));
app.use('/api/users', require('./routes/users'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
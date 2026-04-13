const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware para CORS - permite acceso desde diferentes orígenes
app.use(cors());
// Middleware para parsear JSON en requests
app.use(express.json());
// Servir archivos estáticos de carpeta public
app.use(express.static('public'));

// Importo módulos de rutas
const authRoutes = require('./routes/auth');
const productsRoutes = require('./routes/products');
const paymentRoutes = require('./routes/payment');
const weatherRoutes = require('./routes/weather');

// Registro rutas en la aplicación Express
app.use('/api/auth', authRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/weather', weatherRoutes);

// Ruta principal que sirve index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Manejador de rutas no encontradas (404)
app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

// Inicializo Firestore y cargo datos predeterminados
const { initFirestore } = require('./db/firebase');
initFirestore();

// Inicio servidor en puerto especificado
app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});

module.exports = app;

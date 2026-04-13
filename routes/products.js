const express = require('express');
const { dbGetAll, dbGet, dbAdd } = require('../db/firebase');

const router = express.Router();

// Endpoint que obtiene todos los videojuegos disponibles del catálogo
router.get('/', async (req, res) => {
  try {
    // Obtengo todos los documentos de la colección productos
    const products = await dbGetAll('products');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener productos', error: error.message });
  }
});

// Endpoint que obtiene un producto específico por su ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    // Busco producto en Firestore con ID específico
    const product = await dbGet('products', id);

    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener producto', error: error.message });
  }
});

// Endpoint para agregar nuevo producto (uso: testing/admin)
router.post('/', async (req, res) => {
  try {
    const { name, description, price, genre, platform, release_date } = req.body;

    if (!name || !price) {
      return res.status(400).json({ message: 'Nombre y precio requeridos' });
    }

    // Creo documento nuevo en colección productos
    const product = await dbAdd('products', {
      name,
      description,
      price,
      genre,
      platform,
      release_date,
      created_at: new Date().toISOString()
    });

    res.status(201).json({
      message: 'Producto agregado',
      product
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al agregar producto', error: error.message });
  }
});

module.exports = router;

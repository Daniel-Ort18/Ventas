const express = require('express');
const axios = require('axios');
const { dbGet, dbAdd } = require('../db/firebase');

const router = express.Router();
const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID;
const PAYPAL_API = 'https://api.sandbox.paypal.com'; // Usa ambiente Sandbox para testing

// Endpoint que crea orden de pago en PayPal
router.post('/create-order', async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    // Obtengo producto desde Firestore
    const product = await dbGet('products', productId);

    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    // Calculo monto total
    const amount = (product.price * quantity).toFixed(2);

    // Envío solicitud a API de PayPal para crear orden
    const response = await axios.post(
      `${PAYPAL_API}/v2/checkout/orders`,
      {
        intent: 'CAPTURE',
        purchase_units: [
          {
            amount: {
              currency_code: 'USD',
              value: amount
            },
            description: product.name
          }
        ],
        application_context: {
          brand_name: 'Videojuegos Ventas',
          landing_page: 'BILLING',
          return_url: `${process.env.BASE_URL || 'http://localhost:5000'}/payment-success`,
          cancel_url: `${process.env.BASE_URL || 'http://localhost:5000'}/payment-cancel`
        }
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        auth: {
          username: PAYPAL_CLIENT_ID,
          password: process.env.PAYPAL_SECRET || 'fake_secret'
        }
      }
    );

    res.json({
      id: response.data.id,
      status: response.data.status
    });
  } catch (error) {
    console.error('PayPal error:', error.response?.data || error.message);
    res.status(500).json({
      message: 'Error al crear orden de pago',
      error: error.message
    });
  }
});

// Endpoint que simula captura de pago y crea registro en Firestore
router.post('/capture-order', async (req, res) => {
  try {
    const { orderId, productId, userId } = req.body;

    // Obtengo detalles del producto
    const product = await dbGet('products', productId);

    // Creo registro de orden en colección Firestore
    await dbAdd('orders', {
      user_id: userId || 'anonymous',
      product_id: productId,
      amount: product.price,
      payment_status: 'completed',
      payment_id: orderId,
      created_at: new Date().toISOString()
    });

    res.json({
      message: 'Pago simulado exitosamente',
      paymentStatus: 'APPROVED'
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al capturar pago', error: error.message });
  }
});

module.exports = router;

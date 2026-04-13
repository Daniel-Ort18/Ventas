const express = require('express');
const { auth, dbGet, dbSet, dbUpdate } = require('../db/firebase');

const router = express.Router();

// Middleware que extrae token Bearer del header y verifica su validez con Firebase Admin SDK
const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1];
    if (!token) {
      return res.status(401).json({ message: 'Token no proporcionado' });
    }
    const decodedToken = await auth.verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token inválido', error: error.message });
  }
};

// Register (Create user with Firebase Auth)
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Todos los campos son requeridos' });
    }

    // Creo usuario en Firebase Authentication
    const userRecord = await auth.createUser({
      email,
      password,
      displayName: name
    });

    // Creo documento de usuario en Firestore con datos básicos
    const userData = {
      uid: userRecord.uid,
      email: userRecord.email,
      displayName: name,
      created_at: new Date().toISOString(),
      photoURL: null
    };

    await dbSet('users', userRecord.uid, userData);

    // Genero token personalizado para el cliente
    const customToken = await auth.createCustomToken(userRecord.uid);

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      token: customToken,
      user: {
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: name
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error en el registro', error: error.message });
  }
});

// Endpoint de login que verifica token ID del cliente y retorna datos del usuario
router.post('/login', async (req, res) => {
  try {
    const { email, idToken } = req.body;

    if (!email || !idToken) {
      return res.status(400).json({ message: 'Email e idToken requeridos' });
    }

    // Verifico ID token con Firebase Admin SDK
    const decodedToken = await auth.verifyIdToken(idToken);

    // Obtengo datos del usuario desde Firestore
    const user = await dbGet('users', decodedToken.uid);

    if (!user) {
      return res.status(401).json({ message: 'Usuario no encontrado' });
    }

    res.json({
      message: 'Login exitoso',
      token: idToken,
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error en el login', error: error.message });
  }
});

// Get current user
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await dbGet('users', req.user.uid);
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuario', error: error.message });
  }
});

// Update user profile
router.put('/update', verifyToken, async (req, res) => {
  try {
    const { displayName, photoURL } = req.body;
    const uid = req.user.uid;

    const updateData = {};
    if (displayName) updateData.displayName = displayName;
    if (photoURL !== undefined) updateData.photoURL = photoURL;

    await auth.updateUser(uid, { displayName });
    
    const user = await dbUpdate('users', uid, updateData);

    res.json({
      message: 'Perfil actualizado',
      user
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar perfil', error: error.message });
  }
});

module.exports = router;


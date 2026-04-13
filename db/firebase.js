const admin = require('firebase-admin');
const path = require('path');

// Cargar credenciales del servicio de Firebase Admin SDK desde archivo JSON
const serviceAccount = require(path.join(__dirname, '../firebase-service-account.json'));

// Inicializar Firebase Admin con credenciales de servicio
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: process.env.FIREBASE_PROJECT_ID || 'videojuegos-ventas'
});

const db = admin.firestore();
const auth = admin.auth();

console.log('✅ Firebase Admin initialized');

// Establecer documento con ID específico en colección Firestore
const dbSet = async (collection, documentId, data) => {
  try {
    await db.collection(collection).doc(documentId).set(data);
    return { id: documentId, ...data };
  } catch (error) {
    throw error;
  }
};

// Obtener documento específico por ID desde colección
const dbGet = async (collection, documentId) => {
  try {
    const doc = await db.collection(collection).doc(documentId).get();
    if (!doc.exists) {
      return null;
    }
    return { id: doc.id, ...doc.data() };
  } catch (error) {
    throw error;
  }
};

// Realizar consulta con condición where en colección Firestore
const dbQuery = async (collection, field, operator, value) => {
  try {
    const snapshot = await db.collection(collection).where(field, operator, value).get();
    if (snapshot.empty) {
      return [];
    }
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

// Obtener todos los documentos de una colección
const dbGetAll = async (collection) => {
  try {
    const snapshot = await db.collection(collection).get();
    if (snapshot.empty) {
      return [];
    }
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

// Agregar documento nuevo con ID autogenerado
const dbAdd = async (collection, data) => {
  try {
    const docRef = await db.collection(collection).add(data);
    return { id: docRef.id, ...data };
  } catch (error) {
    throw error;
  }
};

// Actualizar campos específicos de documento existente
const dbUpdate = async (collection, documentId, data) => {
  try {
    await db.collection(collection).doc(documentId).update(data);
    return { id: documentId, ...data };
  } catch (error) {
    throw error;
  }
};

// Eliminar documento de colección
const dbDelete = async (collection, documentId) => {
  try {
    await db.collection(collection).doc(documentId).delete();
    return { id: documentId, deleted: true };
  } catch (error) {
    throw error;
  }
};

// Inicializar colecciones Firestore con datos predeterminados en primera ejecución
async function initFirestore() {
  try {
    // Verificar si colección de productos ya tiene datos
    const productsSnapshot = await db.collection('products').limit(1).get();
    
    if (productsSnapshot.empty) {
      console.log('📦 Inicializando productos predeterminados...');
      
      // Datos iniciales de videojuegos
      const defaultProducts = [
        {
          name: 'Elden Ring',
          description: 'Juego de rol de acción épico',
          price: 59.99,
          genre: 'RPG / Acción',
          platform: 'PlayStation 5',
          release_date: '2022-02-25',
          created_at: admin.firestore.Timestamp.now()
        },
        {
          name: 'The Legend of Zelda: Tears of the Kingdom',
          description: 'Aventura de acción-aventura',
          price: 69.99,
          genre: 'Aventura',
          platform: 'Nintendo Switch',
          release_date: '2023-05-12',
          created_at: admin.firestore.Timestamp.now()
        },
        {
          name: 'Baldur\'s Gate 3',
          description: 'RPG basado en D&D',
          price: 59.99,
          genre: 'RPG / Aventura',
          platform: 'PC / PlayStation 5',
          release_date: '2023-08-03',
          created_at: admin.firestore.Timestamp.now()
        },
        {
          name: 'Starfield',
          description: 'Juego de rol espacial inmersivo',
          price: 69.99,
          genre: 'RPG / Ciencia Ficción',
          platform: 'Xbox Series X/S',
          release_date: '2023-09-06',
          created_at: admin.firestore.Timestamp.now()
        },
        {
          name: 'Final Fantasy XVI',
          description: 'Juego de rol de fantasía épica',
          price: 59.99,
          genre: 'RPG / Fantasía',
          platform: 'PlayStation 5',
          release_date: '2023-06-22',
          created_at: admin.firestore.Timestamp.now()
        }
      ];

      // Agregar cada producto predeterminado a Firestore
      for (const product of defaultProducts) {
        await db.collection('products').add(product);
      }
      
      console.log('✅ Productos predeterminados insertados');
    }
  } catch (error) {
    console.error('Error inicializando Firestore:', error.message);
  }
}

module.exports = {
  db,
  auth,
  dbSet,
  dbGet,
  dbQuery,
  dbGetAll,
  dbAdd,
  dbUpdate,
  dbDelete,
  initFirestore,
  admin
};

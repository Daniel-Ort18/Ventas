# VENTAS - Video Game Sales Platform

Aplicación web híbrida para venta de videojuegos. Stack: Node.js + Express (backend), Vanilla JavaScript (frontend), Firebase Firestore (database), Firebase Authentication (auth), OpenWeatherMap (climate), Leaflet.js (maps), PayPal (payments).

---

## Instalación Rápida

### Requisitos Previos

- Node.js v14+
- npm
- Credenciales de Firebase (ver sección Firebase Setup)

### Pasos de Instalación

```bash
# Clonar/descargar proyecto
cd Ventas

# Instalar dependencias
npm install

# Obtener firebase-service-account.json (CRÍTICO)
# Descargar desde: Firebase Console → ⚙️ Configuración → Cuentas de Servicio → Generate Private Key
# Colocar en raíz: Ventas/firebase-service-account.json

# Iniciar servidor
npm start
```

Servidor disponible en: `http://localhost:5000`

---

## Configuración Firebase

### Obtener Credenciales (5 minutos)

1. Abrir: https://console.firebase.google.com/
2. Seleccionar proyecto: `videojuegos-ventas`
3. Configuración (engranaje) → Cuentas de Servicio
4. Seleccionar Node.js
5. Hacer clic: "Generar nueva clave privada"
6. Descargar archivo `videojuegos-ventas-xxxxx.json`
7. Renombrar a `firebase-service-account.json`
8. Colocar en raíz del proyecto

### Verificación .env

El archivo `.env` ya contiene variables públicas. Verificar contenido:

```env
FIREBASE_PROJECT_ID=videojuegos-ventas
FIREBASE_API_KEY=AIzaSyDHg4jKb8PSPAREelJlL38SikbAic1HZLs
FIREBASE_AUTH_DOMAIN=videojuegos-ventas.firebaseapp.com
FIREBASE_STORAGE_BUCKET=videojuegos-ventas.firebasestorage.app
FIREBASE_MESSAGING_SENDER_ID=746191662511
FIREBASE_APP_ID=1:746191662511:web:xxxxx
PORT=5000
```

### Habilitar en Firebase Console

1. **Firestore Database**
   - Ir a: Firestore Database
   - Click: "Crear Base de Datos"
   - Modo: Desarrollo
   - Región: us-east1
   - Click: "Crear"

2. **Authentication**
   - Ir a: Authentication
   - Click: "Comenzar"
   - Habilitar: Email/Contraseña

---

## Estructura del Proyecto

```
Ventas/
├─ server.js                          # Entry point Express
├─ package.json                       # Dependencias
├─ .env                               # Variables (públicas)
├─ .gitignore                         # Git ignore
├─ firebase-service-account.json      # Credenciales (agregar)
│
├─ db/
│  └─ firebase.js                     # Firestore + Admin SDK
│
├─ routes/
│  ├─ auth.js                         # Autenticación Firebase
│  ├─ products.js                     # Gestión productos
│  ├─ payment.js                      # Pagos PayPal
│  └─ weather.js                      # OpenWeatherMap
│
└─ public/
   ├─ index.html                      # Página principal
   ├─ styles.css                      # Estilos
   └─ js/
      ├─ app.js                       # Lógica frontend
      ├─ firebase-config.js           # Config Firebase cliente
      └─ payments.js                  # PayPal SDK
```

---

## Arquitectura

### Autenticación (Híbrida)

```
Cliente (Vanilla JS + Firebase SDK)
    ↓ signInWithEmailAndPassword()
Firebase Auth
    ↓ getIdToken()
Backend Express (verifyToken middleware)
    ↓ firebase-admin verificación
Firestore (user document)
    ↓
Retorna user data + token
```

### Endpoints API

| Método | Ruta | Autenticación | Función |
|--------|------|---------------|---------|
| POST | `/api/auth/register` | No | Crear usuario Firebase + Firestore |
| POST | `/api/auth/login` | No | Verificar credenciales + retornar token |
| GET | `/api/auth/me` | Bearer | Obtener datos usuario autenticado |
| PUT | `/api/auth/update` | Bearer | Actualizar perfil usuario |
| GET | `/api/products` | No | Obtener todos productos Firestore |
| GET | `/api/products/:id` | No | Obtener producto específico |
| POST | `/api/payment/complete` | Bearer | Crear orden en Firestore |
| GET | `/api/weather/current` | No | OpenWeatherMap (params: lat, lon) |

---

## Firestore Collections

### Collection: users

```json
{
  "uid": "firebase_uid",
  "email": "user@example.com",
  "displayName": "Juan Pérez",
  "photoURL": null,
  "created_at": "2026-04-09T..."
}
```

### Collection: products

```json
{
  "id": "auto-id",
  "name": "Elden Ring",
  "description": "Action RPG",
  "price": 59.99,
  "genre": "RPG / Acción",
  "platform": "PlayStation 5",
  "release_date": "2022-02-25"
}
```

Inicialización automática: 5 videojuegos seeded en `db/firebase.js`

### Collection: orders

```json
{
  "id": "auto-id",
  "user_id": "uid_usuario",
  "product_id": "id_producto",
  "amount": 59.99,
  "payment_status": "completed",
  "payment_id": "ORDER_xxxxx",
  "created_at": "2026-04-09T..."
}
```

---

## Firebase Helpers (db/firebase.js)

```javascript
// Establecer documento con ID específico
await dbSet(collection, documentId, data);

// Obtener documento por ID
const doc = await dbGet(collection, documentId);

// Obtener todos documentos de colección
const docs = await dbGetAll(collection);

// Agregar documento con auto ID
const ref = await dbAdd(collection, data);

// Actualizar campos específicos
await dbUpdate(collection, documentId, updateData);

// Eliminar documento
await dbDelete(collection, documentId);

// Consultar documentos (where condition)
const results = await dbQuery(collection, field, operator, value);
// Ejemplo: dbQuery('orders', 'user_id', '==', userId)
```

---

## Frontend (Vanilla JavaScript)

### Flujo de Autenticación

```javascript
// En handleLogin():
const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
const idToken = await userCredential.user.getIdToken();

// Backend verifica token:
const response = await axios.post(`${API_BASE}/auth/login`, { email, idToken });
currentUser = response.data.user;
```

### Escucha de Cambios de Auth

```javascript
// En loadUserSession():
firebase.auth().onAuthStateChanged(async (firebaseUser) => {
  if (firebaseUser) {
    // Usuario autenticado - obtener datos del servidor
    const idToken = await firebaseUser.getIdToken();
    const response = await axios.get(`${API_BASE}/auth/me`, {
      headers: { 'Authorization': `Bearer ${idToken}` }
    });
    currentUser = response.data;
  } else {
    // Usuario no autenticado
    currentUser = null;
  }
});
```

---

## Backend (Node.js + Express)

### Middleware de Verificación

```javascript
// En routes/auth.js:
const verifyToken = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).send('No token');
  
  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    res.status(401).send('Invalid token');
  }
};
```

### Creación de Usuario

```javascript
// En POST /api/auth/register:
const userRecord = await admin.auth().createUser({
  email: email,
  password: password,
  displayName: name
});

// Crear documento Firestore
await dbSet('users', userRecord.uid, {
  uid: userRecord.uid,
  email: email,
  displayName: name,
  created_at: new Date()
});
```

---

## Testing Local

### 1. Registrar Usuario

```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "Password123!"
}
```

### 2. Login

```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "idToken": "firebase_id_token"
}
```

### 3. Obtener Productos

```bash
GET http://localhost:5000/api/products
```

### 4. Crear Orden (con Bearer Token)

```bash
POST http://localhost:5000/api/payment/complete
Authorization: Bearer firebase_id_token
Content-Type: application/json

{
  "productId": "producto_id",
  "amount": 59.99
}
```

---

## Troubleshooting

### Error: "Firebase Admin initialization failed"

Causa: `firebase-service-account.json` no existe o es inválido

Solución:
1. Verificar que archivo existe en raíz del proyecto
2. Descargar nuevamente de Firebase Console
3. Verificar que contiene JSON válido: `cat firebase-service-account.json | jq`

### Error: "Port 5000 already in use"

Causa: Otro proceso usa puerto 5000

Solución:
1. Cambiar PORT en .env: `PORT=3000`
2. O terminar proceso en puerto 5000

```bash
# Windows PowerShell:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Error: "Cannot find module 'firebase-admin'"

Causa: Dependencias no instaladas

Solución:
```bash
npm install
npm install firebase-admin --save
```

### Error: "Firestore permission denied"

Causa: Reglas de Firestore muy restrictivas

Solución: En Firebase Console → Firestore → Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read: if request.auth.uid == uid;
      allow write: if request.auth.uid == uid;
    }
    match /products/{document=**} {
      allow read: if true;
    }
    match /orders/{document=**} {
      allow read: if request.auth.uid == resource.data.user_id;
      allow create: if request.auth != null;
    }
  }
}
```

### Error: "CORS blocked"

Causa: Servidor frontend intenta acceder a backend sin CORS habilitado

Solución: Verificar `server.js` contiene:

```javascript
app.use(cors());
```

### Usuario no se crea en Firebase

Causa: Credenciales inválidas o servicio no habilitado

Solución:
1. Verificar email válido
2. Verificar Password cumple requisitos Firebase (6+ caracteres)
3. Verificar Authentication habilitado en Firebase Console
4. Revisar logs: `npm start`

---

## Deployment

### Render.com

1. Conectar repositorio GitHub
2. Crear Web Service
3. Configurar build: `npm install`
4. Configurar start: `npm start`
5. Pasar variables de entorno:
   - .env (público)
   - firebase-service-account.json (archivo)

### Railway.app

```bash
railway init
railway add
railway up
```

### Environment Production

1. Cambiar Firebase Firestore Rules a modo Producción
2. Configurar dominio autorizado en Firebase Console
3. Usar HTTPS en todas URLs
4. Implementar rate limiting en backend
5. Validar todos los inputs

---

## Notas Importantes

- `firebase-service-account.json` NUNCA se sube a GitHub (está en .gitignore)
- Claves públicas en .env son seguras
- Clave privada en JSON es sensible - mantener confidencial
- Backend verifica TODOS los tokens en cada request
- Firestore mantiene datos en sincronización real-time
- PayPal en Sandbox para testing
- Geolocalización requiere HTTPS en producción (HTTP en localhost)

---

## Dependencias Principales

```json
{
  "express": "^4.18.2",
  "firebase-admin": "^11.0.0",
  "cors": "^2.8.5",
  "axios": "^1.3.2",
  "dotenv": "^16.0.3"
}
```

Frontend también carga:
- Firebase SDK v9 (desde CDN)
- Leaflet.js (mapas)
- PayPal SDK (pagos)

---

## Características Implementadas

- ✅ Registro e login con Firebase Auth
- ✅ Base de datos Firestore con sincronización real-time
- ✅ Gestión de usuarios y perfiles
- ✅ Catálogo de 5 videojuegos
- ✅ Carrito y pagos con PayPal
- ✅ Órdenes en Firestore
- ✅ Geolocalización con HTML5 Geolocation API
- ✅ Información climática con OpenWeatherMap
- ✅ Mapas interactivos con Leaflet.js
- ✅ Diseño responsive mobile-first
- ✅ Middleware de autenticación en backend
- ✅ Validación de tokens Firebase

---

## Próximos Pasos

1. Descargar `firebase-service-account.json`
2. `npm install`
3. `npm start`
4. Abrir `http://localhost:5000`
5. Registrarse
6. Probar funcionalidades
7. Deploy en Render/Railway

---

**Versión 2.0.0 | Firebase Hybrid | 2026**

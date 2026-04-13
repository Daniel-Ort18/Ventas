// Global Variables
const API_BASE = 'http://localhost:5000/api';
let currentUser = null;
let userLocation = { lat: 40.4168, lon: -3.7038 }; // Default: Madrid
let mapSearch = null;
let mapCompany = null;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
});

function initializeApp() {
  setUpNavigation();
  setUpEventListeners();
  loadUserSession();
  getGeolocation();
  loadFeaturedProducts();
}

// Navigation Setup
function setUpNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.getAttribute('data-page');
      navigateTo(page);
      
      // Remove active class from all links
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      // Close mobile menu
      navMenu.classList.remove('active');
    });
  });

  hamburger?.addEventListener('click', () => {
    navMenu.classList.toggle('active');
  });
}

function navigateTo(page) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  // Show selected page
  const targetPage = document.getElementById(page);
  if (targetPage) {
    targetPage.classList.add('active');

    // Initialize page-specific features
    if (page === 'home') {
      initializeHome();
    } else if (page === 'search') {
      initializeSearchMap();
    } else if (page === 'products') {
      loadAllProducts();
    } else if (page === 'about') {
      initializeCompanyMap();
    }
  }
}

// Event Listeners
function setUpEventListeners() {
  // Login & Register
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }
  
  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }

  // Modal close
  const modal = document.getElementById('product-modal');
  const closeBtn = document.querySelector('.close');
  
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.style.display = 'none';
    });
  }

  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });
}

// Geolocation
function getGeolocation() {
  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(
      function(position) {
        userLocation = {
          lat: position.coords.latitude,
          lon: position.coords.longitude
        };
        console.log('📍 Ubicación obtenida:', userLocation);
        updateLocationInfo();
        getWeather();
      },
      function(error) {
        console.log('Geolocalización no disponible:', error.message);
        console.log('Usando ubicación por defecto: Madrid');
        updateLocationInfo();
        getWeather();
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  }
}

// Update Location Info
function updateLocationInfo() {
  const locationInfo = document.getElementById('location-info');
  if (locationInfo) {
    locationInfo.innerHTML = `
      <p><strong>Latitud:</strong> ${userLocation.lat.toFixed(5)}°</p>
      <p><strong>Longitud:</strong> ${userLocation.lon.toFixed(5)}°</p>
      <p>📍 Coordenadas actualizadas</p>
    `;
  }
}

// Get Weather
async function getWeather() {
  try {
    const response = await axios.get(`${API_BASE}/weather/current`, {
      params: {
        lat: userLocation.lat,
        lon: userLocation.lon
      }
    });

    const weather = response.data;
    const weatherInfo = document.getElementById('weather-info');
    
    if (weatherInfo) {
      weatherInfo.innerHTML = `
        <p><strong>Ciudad:</strong> ${weather.city}</p>
        <p><strong>Temperatura:</strong> ${weather.temperature}°C</p>
        <p><strong>Sensación:</strong> ${weather.feelsLike}°C</p>
        <p><strong>Descripción:</strong> ${weather.description}</p>
        <p><strong>Humedad:</strong> ${weather.humidity}%</p>
        <p><strong>Velocidad del viento:</strong> ${weather.windSpeed} m/s</p>
      `;
    }
  } catch (error) {
    console.error('Error al obtener clima:', error);
  }
}

// Initialize Home Page
function initializeHome() {
  updateLocationInfo();
  getWeather();
}

// Featured Products
async function loadFeaturedProducts() {
  try {
    const response = await axios.get(`${API_BASE}/products`);
    const products = response.data.slice(0, 3);
    const container = document.getElementById('featured-products');
    
    if (container) {
      container.innerHTML = products.map(product => createProductCard(product)).join('');
      attachProductCardListeners();
    }
  } catch (error) {
    console.error('Error al cargar productos destacados:', error);
  }
}

// All Products
async function loadAllProducts() {
  try {
    const response = await axios.get(`${API_BASE}/products`);
    const products = response.data;
    const container = document.getElementById('all-products');
    
    if (container) {
      container.innerHTML = products.map(product => createProductCard(product)).join('');
      attachProductCardListeners();
    }
  } catch (error) {
    console.error('Error al cargar productos:', error);
  }
}

// Create Product Card
function createProductCard(product) {
  return `
    <div class="product-card" data-product-id="${product.id}">
      <div class="product-image">🎮</div>
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <p class="product-description">${product.description || 'Un juego increíble'}</p>
        <span class="product-genre">${product.genre}</span>
        <p style="font-size: 0.85rem; color: #636e72;">🖥️ ${product.platform}</p>
        <p class="product-price">$${product.price}</p>
        <button class="btn-primary buy-btn" data-product-id="${product.id}">🛒 Comprar Ahora</button>
      </div>
    </div>
  `;
}

// Attach Product Card Listeners
function attachProductCardListeners() {
  const buyBtns = document.querySelectorAll('.buy-btn');
  
  buyBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const productId = btn.getAttribute('data-product-id');
      showPaymentModal(productId);
    });
  });

  const cards = document.querySelectorAll('.product-card');
  cards.forEach(card => {
    card.addEventListener('click', (e) => {
      if (!e.target.classList.contains('buy-btn')) {
        const productId = card.getAttribute('data-product-id');
        showProductDetails(productId);
      }
    });
  });
}

// Show Product Details
async function showProductDetails(productId) {
  try {
    const response = await axios.get(`${API_BASE}/products/${productId}`);
    const product = response.data;
    const modal = document.getElementById('product-modal');
    const detailsDiv = document.getElementById('product-details');

    detailsDiv.innerHTML = `
      <div class="product-detail">
        <h2>${product.name}</h2>
        <p><strong>Descripción:</strong> ${product.description}</p>
        <p><strong>Género:</strong> ${product.genre}</p>
        <p><strong>Plataforma:</strong> ${product.platform}</p>
        <p><strong>Fecha de Lanzamiento:</strong> ${product.release_date}</p>
        <h3 class="product-price">$${product.price}</h3>
        <button class="btn-primary buy-btn" data-product-id="${product.id}">Comprar Ahora</button>
      </div>
    `;

    modal.style.display = 'block';
    document.querySelector('.buy-btn').addEventListener('click', () => {
      showPaymentModal(productId);
    });
  } catch (error) {
    console.error('Error al cargar detalles del producto:', error);
  }
}

// Show Payment Modal
async function showPaymentModal(productId) {
  try {
    const response = await axios.get(`${API_BASE}/products/${productId}`);
    const product = response.data;

    showAlert(`Procesando pago de ${product.name} - $${product.price}`, 'info');

    // Simulated PayPal payment (in production, use PayPal SDK)
    setTimeout(() => {
      completePayment(productId);
    }, 2000);
  } catch (error) {
    console.error('Error al procesar pago:', error);
    showAlert('Error al procesar el pago', 'error');
  }
}

// Complete Payment
async function completePayment(productId) {
  try {
    // Get or create order ID (simulated)
    const orderId = `ORDER_${Date.now()}`;
    
    const response = await axios.post(`${API_BASE}/payment/capture-order`, {
      orderId,
      productId,
      userId: currentUser?.id || 1
    });

    showAlert('¡Pago realizado exitosamente! Gracias por tu compra.', 'success');
    document.getElementById('product-modal').style.display = 'none';
  } catch (error) {
    console.error('Error al completar pago:', error);
    showAlert('Error al completar el pago', 'error');
  }
}

// Search Map
function initializeSearchMap() {
  if (mapSearch) {
    mapSearch.invalidateSize();
    return;
  }

  mapSearch = L.map('map-search').setView([userLocation.lat, userLocation.lon], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap',
    maxZoom: 19
  }).addTo(mapSearch);

  // Add user location marker
  L.marker([userLocation.lat, userLocation.lon])
    .addTo(mapSearch)
    .bindPopup('📍 Tu ubicación')
    .openPopup();

  // Add some nearby places
  const nearbyPlaces = [
    { lat: userLocation.lat + 0.01, lon: userLocation.lon + 0.01, name: 'Tienda de Videojuegos A' },
    { lat: userLocation.lat - 0.01, lon: userLocation.lon + 0.01, name: 'Tienda de Videojuegos B' },
    { lat: userLocation.lat + 0.01, lon: userLocation.lon - 0.01, name: 'Tienda de Videojuegos C' }
  ];

  nearbyPlaces.forEach(place => {
    L.marker([place.lat, place.lon], {
      icon: L.icon({
        iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMiIgZmlsbD0iIzAwYjg5NCI+PC9jaXJjbGU+PC9zdmc+',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        popupAnchor: [0, -12]
      })
    })
    .addTo(mapSearch)
    .bindPopup(`🏪 ${place.name}`);
  });
}

// Company Map
function initializeCompanyMap() {
  if (mapCompany) {
    mapCompany.invalidateSize();
    return;
  }

  // Madrid coordinates
  const companyLat = 40.4168;
  const companyLon = -3.7038;

  mapCompany = L.map('map-company').setView([companyLat, companyLon], 15);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap',
    maxZoom: 19
  }).addTo(mapCompany);

  L.marker([companyLat, companyLon])
    .addTo(mapCompany)
    .bindPopup('<b>Videojuegos Ventas</b><br>Calle del Juego 123<br>Madrid, España')
    .openPopup();
}

// Authentication
async function handleLogin(e) {
  e.preventDefault();

  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    // Autentico usuario con Firebase Auth usando email y contraseña
    const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
    // Obtengo token ID del usuario autenticado
    const idToken = await userCredential.user.getIdToken();

    // Envío credenciales al backend para verificación adicional
    const response = await axios.post(`${API_BASE}/auth/login`, {
      email,
      idToken
    });

    // Almaceno datos del usuario en memoria y localStorage
    currentUser = response.data.user;
    localStorage.setItem('token', idToken);
    localStorage.setItem('user', JSON.stringify(currentUser));

    showAlert(`¡Bienvenido ${currentUser.displayName}!`, 'success');
    updateAuthMenu();
    navigateTo('home');

    // Limpio formulario de login
    document.getElementById('login-form').reset();
  } catch (error) {
    showAlert(error.message || 'Error en el login', 'error');
  }
}

async function handleRegister(e) {
  e.preventDefault();

  const name = document.getElementById('register-name').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;

  try {
    // Creo usuario nuevo en Firebase Authentication
    const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
    // Actualizo perfil del usuario con su nombre
    await userCredential.user.updateProfile({
      displayName: name
    });

    // Envío datos de registro al backend para crear documento en Firestore
    const response = await axios.post(`${API_BASE}/auth/register`, {
      name,
      email,
      password
    });

    // Almaceno datos del usuario nuevo en memoria y localStorage
    currentUser = response.data.user;
    const idToken = await userCredential.user.getIdToken();
    localStorage.setItem('token', idToken);
    localStorage.setItem('user', JSON.stringify(currentUser));

    showAlert(`¡Registro exitoso! Bienvenido ${currentUser.displayName}`, 'success');
    updateAuthMenu();
    navigateTo('home');

    // Clear form
    document.getElementById('register-form').reset();
  } catch (error) {
    showAlert(error.message || 'Error en el registro', 'error');
  }
}

function switchAuth(e) {
  e.preventDefault();
  document.getElementById('login-form').parentElement.classList.toggle('hidden');
  document.getElementById('register-box').classList.toggle('hidden');
}

function loadUserSession() {
  // Establezco listener en Firebase Auth para reaccionar a cambios de autenticación
  firebase.auth().onAuthStateChanged(async (firebaseUser) => {
    if (firebaseUser) {
      try {
        // Obtengo token ID del usuario y solicito datos del servidor
        const idToken = await firebaseUser.getIdToken();
        const response = await axios.get(`${API_BASE}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${idToken}`
          }
        });
        // Almaceno datos de usuario en memoria y localStorage
        currentUser = response.data;
        localStorage.setItem('token', idToken);
        localStorage.setItem('user', JSON.stringify(currentUser));
        updateAuthMenu();
      } catch (error) {
        console.error('Error cargando datos del usuario:', error);
        // Si hay error, limpio sesión del usuario
        currentUser = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        updateAuthMenu();
      }
    } else {
      // Usuario no autenticado - limpio variables de sesión
      currentUser = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      updateAuthMenu();
    }
  });
}

function updateAuthMenu() {
  const authMenu = document.getElementById('auth-menu');
  if (currentUser) {
    // Si hay usuario autenticado, muestro botón de logout con su nombre
    authMenu.innerHTML = `
      <a href="#" class="nav-link" onclick="logout(event)">👋 Cerrar Sesión (${currentUser.displayName})</a>
    `;
  } else {
    // Si no hay usuario, muestro botón de login
    authMenu.innerHTML = `
      <a href="#login" class="nav-link" data-page="login">👤 Login</a>
    `;
  }
}

function logout(e) {
  e.preventDefault();
  firebase.auth().signOut().then(() => {
    currentUser = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateAuthMenu();
    showAlert('Sesión cerrada', 'info');
    navigateTo('home');
  }).catch((error) => {
    showAlert('Error al cerrar sesión', 'error');
  });
}

// Show Alert
function showAlert(message, type = 'info') {
  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.textContent = message;
  
  const container = document.querySelector('.container');
  container?.insertBefore(alert, container.firstChild);

  setTimeout(() => {
    alert.remove();
  }, 5000);
}

// Global function for auth toggle
function switchAuth(e) {
  e.preventDefault();
  const loginBox = document.querySelector('.auth-box:not(.hidden)');
  const registerBox = document.getElementById('register-box');

  if (loginBox && registerBox) {
    loginBox.classList.toggle('hidden');
    registerBox.classList.toggle('hidden');
  }
}

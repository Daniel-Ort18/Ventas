// Configuración de Firebase del proyecto videojuegos-ventas
const firebaseConfig = {
  apiKey: "AIzaSyDHg4jKb8PSPAREelJlL38SikbAic1HZLs",
  authDomain: "videojuegos-ventas.firebaseapp.com",
  projectId: "videojuegos-ventas",
  storageBucket: "videojuegos-ventas.firebasestorage.app",
  messagingSenderId: "746191662511",
  appId: "1:746191662511:web:2805ef91c363614588535a",
  measurementId: "G-HWWN5L0HNQ"
};

// Inicializo Firebase con la configuración
firebase.initializeApp(firebaseConfig);

// Obtengo referencias a los servicios de Firebase
const auth = firebase.auth();
const db = firebase.firestore();

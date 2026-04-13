const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'videojuegos.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error al conectar a la base de datos:', err.message);
  } else {
    console.log('✅ Conectado a la base de datos SQLite');
  }
});

// Helper functions para promises (evitar recursión infinita)
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID });
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

function initDatabase() {
  db.serialize(() => {
    // Table users
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Table products
    db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        image_url TEXT,
        genre TEXT,
        platform TEXT,
        release_date TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Table orders
    db.run(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        payment_status TEXT DEFAULT 'pending',
        payment_id TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      )
    `);

    // Check default products
    db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
      if (!err && row && row.count === 0) {
        const defaultProducts = [
          {
            name: 'Elden Ring',
            description: 'Juego de rol de acción épico',
            price: 59.99,
            genre: 'RPG / Acción',
            platform: 'PlayStation 5',
            release_date: '2022-02-25'
          },
          {
            name: 'The Legend of Zelda: Tears of the Kingdom',
            description: 'Aventura de acción-aventura',
            price: 69.99,
            genre: 'Aventura',
            platform: 'Nintendo Switch',
            release_date: '2023-05-12'
          },
          {
            name: 'Baldur\'s Gate 3',
            description: 'RPG basado en D&D',
            price: 59.99,
            genre: 'RPG / Aventura',
            platform: 'PC / PlayStation 5',
            release_date: '2023-08-03'
          },
          {
            name: 'Starfield',
            description: 'Juego de rol espacial inmersivo',
            price: 69.99,
            genre: 'RPG / Ciencia Ficción',
            platform: 'Xbox Series X/S',
            release_date: '2023-09-06'
          },
          {
            name: 'Final Fantasy XVI',
            description: 'Juego de rol de fantasía épica',
            price: 59.99,
            genre: 'RPG / Fantasía',
            platform: 'PlayStation 5',
            release_date: '2023-06-22'
          }
        ];

        defaultProducts.forEach(product => {
          db.run(
            'INSERT INTO products (name, description, price, genre, platform, release_date) VALUES (?, ?, ?, ?, ?, ?)',
            [product.name, product.description, product.price, product.genre, product.platform, product.release_date]
          );
        });
        console.log('📦 Productos predeterminados insertados');
      }
    });
  });
}

module.exports = { db, dbRun, dbGet, dbAll, initDatabase };

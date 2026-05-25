const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ridix_elixir',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

// Test de connexion
pool.getConnection()
  .then(conn => {
    console.log('✅ Base de données connectée avec succès');
    conn.release();
  })
  .catch(err => {
    console.error('❌ Erreur connexion base de données:', err.message);
  });

module.exports = pool;

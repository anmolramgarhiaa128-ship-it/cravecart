// config/db.js
// This file only creates and exports the MySQL connection pool.
// All actual queries are written directly inside app.js (as required for this project).

const mysql = require('mysql2/promise');

// Create a connection pool (better than a single connection for a web app)
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'system',          // <-- put your MySQL root password here
  database: 'cravecart',
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = pool;

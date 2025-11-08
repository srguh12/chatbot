/*
 Configuracion de MySQL (mysql2/promise)
 Lee variables de entorno y expone un pool reusable.
*/
const mysql = require('mysql2/promise');

const config = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'proyecto_chatbot',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool;
function getPool() {
  if (!pool) {
    pool = mysql.createPool(config);
  }
  return pool;
}

module.exports = { getPool };


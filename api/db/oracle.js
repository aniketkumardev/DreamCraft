import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || 'password',
  database: process.env.MYSQL_DATABASE || 'EventDB',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool = null;

export async function initializeDatabase() {
  try {
    pool = await mysql.createPool(dbConfig);
    console.log('MySQL pool created successfully');
  } catch (error) {
    console.error('Error creating MySQL pool:', error);
    throw error;
  }
}

export function getConnection() {
  if (!pool) {
    throw new Error('Database pool not initialized');
  }
  return pool;
}

export async function closeDatabase() {
  if (pool) {
    await pool.end();
    console.log('MySQL pool closed');
  }
}

export async function executeQuery(sql, binds = []) {
  try {
    const [rows] = await getConnection().query(sql, binds);
    return { rows };
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Emulate trigger-based ID generation when DB triggers are unavailable
// Computes next numeric suffix from existing IDs and returns prefixed ID
export async function getNextPrefixedId(tableName, idColumn, prefix, padLength = 3) {
  const sql = `SELECT IFNULL(MAX(CAST(REGEXP_SUBSTR(${idColumn}, '\\d+') AS UNSIGNED)), 0) + 1 AS next FROM ${tableName}`;
  const [rows] = await getConnection().query(sql);
  const next = (rows && rows[0] && (rows[0].next || rows[0].NEXT)) || 1;
  const padded = String(next).padStart(padLength, '0');
  return `${prefix}${padded}`;
}

export default {
  initializeDatabase,
  getConnection,
  closeDatabase,
  executeQuery,
  getNextPrefixedId
};

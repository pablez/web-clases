const { Pool } = require('pg');

// Configuración de la conexión a PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Función para ejecutar consultas
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Consulta ejecutada', { text, duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Error en consulta de base de datos:', error);
    throw error;
  }
};

// Función para obtener un cliente de la pool (para transacciones)
const getClient = async () => {
  return await pool.connect();
};

// Función para probar la conexión
const testConnection = async () => {
  try {
    const res = await query('SELECT NOW() as tiempo_actual, version() as version_pg');
    console.log('✅ Conexión a PostgreSQL exitosa:', res.rows[0]);
    return true;
  } catch (error) {
    console.error('❌ Error conectando a PostgreSQL:', error.message);
    return false;
  }
};

// Cerrar la pool cuando la aplicación se cierre
const closePool = async () => {
  await pool.end();
  console.log('Pool de conexiones PostgreSQL cerrada');
};

module.exports = {
  query,
  getClient,
  testConnection,
  closePool,
  pool
};

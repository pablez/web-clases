require('dotenv').config();
const { Client } = require('pg');

const createDatabase = async () => {
  console.log('🔄 Creando base de datos cursos_db...');

  // Parsear la URL de conexión para obtener los componentes
  const dbUrl = new URL(process.env.DATABASE_URL);
  const dbName = dbUrl.pathname.substring(1); // Remover el '/' inicial

  // Crear conexión a PostgreSQL sin especificar la base de datos
  const client = new Client({
    host: dbUrl.hostname,
    port: dbUrl.port || 5432,
    user: dbUrl.username,
    password: dbUrl.password,
    database: 'postgres' // Conectar a la base de datos por defecto
  });

  try {
    await client.connect();
    console.log('✅ Conectado a PostgreSQL');

    // Verificar si la base de datos ya existe
    const checkResult = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbName]
    );

    if (checkResult.rows.length > 0) {
      console.log(`✅ La base de datos '${dbName}' ya existe`);
    } else {
      // Crear la base de datos
      await client.query(`CREATE DATABASE "${dbName}"`);
      console.log(`✅ Base de datos '${dbName}' creada exitosamente`);
    }

  } catch (error) {
    console.error('❌ Error creando la base de datos:', error.message);
    throw error;
  } finally {
    await client.end();
    console.log('🔌 Conexión cerrada');
  }
};

// Ejecutar solo si se llama directamente
if (require.main === module) {
  createDatabase()
    .then(() => {
      console.log('✨ Proceso completado. Ahora puedes ejecutar: npm run db:migrate');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Proceso falló:', error.message);
      console.log('\n💡 Alternativas:');
      console.log('1. Usar pgAdmin4 para crear la base de datos manualmente');
      console.log('2. Ejecutar: psql -U postgres -c "CREATE DATABASE cursos_db;"');
      process.exit(1);
    });
}

module.exports = { createDatabase };

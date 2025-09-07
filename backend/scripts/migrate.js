require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { query, testConnection, closePool } = require('../config/database');

const runMigrations = async () => {
  console.log('🔄 Iniciando migración de base de datos...');

  try {
    // Probar conexión
    const connected = await testConnection();
    if (!connected) {
      throw new Error('No se pudo conectar a la base de datos');
    }

    // Leer y ejecutar schema.sql
    const schemaPath = path.join(__dirname, '../../db/schema.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Archivo schema.sql no encontrado en: ${schemaPath}`);
    }

    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('📋 Ejecutando schema.sql...');
    await query(schema);
    console.log('✅ Schema ejecutado exitosamente');

    // Leer y ejecutar seeds.sql
    const seedsPath = path.join(__dirname, '../../db/seeds.sql');
    if (fs.existsSync(seedsPath)) {
      const seeds = fs.readFileSync(seedsPath, 'utf8');
      
      console.log('🌱 Ejecutando seeds.sql...');
      await query(seeds);
      console.log('✅ Seeds ejecutados exitosamente');
    } else {
      console.log('⚠️  Archivo seeds.sql no encontrado, saltando...');
    }

    // Verificar que las tablas se crearon
    const tablesResult = await query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);

    console.log('\n📊 Tablas creadas:');
    tablesResult.rows.forEach(row => {
      console.log(`   - ${row.table_name}`);
    });

    console.log('\n🎉 Migración completada exitosamente!');

  } catch (error) {
    console.error('❌ Error durante la migración:', error.message);
    throw error;
  } finally {
    await closePool();
  }
};

// Ejecutar solo si se llama directamente
if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log('✨ Proceso completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Proceso falló:', error.message);
      process.exit(1);
    });
}

module.exports = { runMigrations };

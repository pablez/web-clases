require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { testConnection } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:4321'
}));
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas básicas
app.get('/', (req, res) => {
  res.json({
    message: 'API de Cursos de Apoyo Escolar y Programación',
    version: '1.0.0',
    status: 'funcionando'
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Rutas de la API
const authRoutes = require('./routes/auth');
const cursosRoutes = require('./routes/cursos');

app.use('/api/auth', authRoutes);
app.use('/api/cursos', cursosRoutes);

// Rutas temporales para desarrollo
app.use('/api/usuarios', (req, res) => res.json({ message: 'Rutas de usuarios - próximamente' }));
app.use('/api/inscripciones', (req, res) => res.json({ message: 'Rutas de inscripciones - próximamente' }));
app.use('/api/asistencia', (req, res) => res.json({ message: 'Rutas de asistencia - próximamente' }));
app.use('/api/promociones', (req, res) => res.json({ message: 'Rutas de promociones - próximamente' }));

// Manejo de errores 404
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    path: req.originalUrl
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Error interno del servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Algo salió mal'
  });
});

// Iniciar servidor
const startServer = async () => {
  // Probar conexión a la base de datos
  const dbConnected = await testConnection();
  
  if (!dbConnected) {
    console.error('❌ No se pudo conectar a la base de datos. Revisa la configuración en .env');
    console.log('💡 Ejemplo de DATABASE_URL: postgresql://usuario:contraseña@localhost:5432/cursos_db');
    // Continuar sin base de datos para desarrollo
  }

  app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
    console.log(`📖 Documentación disponible en: http://localhost:${PORT}`);
    console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🗄️  Base de datos: ${dbConnected ? '✅ Conectada' : '❌ Desconectada'}`);
    
    if (dbConnected) {
      console.log('\n📋 Rutas disponibles:');
      console.log('   GET  /api/health - Estado del servidor');
      console.log('   POST /api/auth/login - Iniciar sesión');
      console.log('   POST /api/auth/register - Registrar usuario');
      console.log('   GET  /api/auth/profile - Perfil del usuario');
      console.log('   GET  /api/cursos - Listar cursos');
      console.log('   GET  /api/cursos/:id - Obtener curso específico');
    }
  });
};

startServer();

module.exports = app;

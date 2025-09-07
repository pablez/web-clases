const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { query } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Validaciones
const loginValidation = [
  body('correo')
    .isEmail()
    .normalizeEmail()
    .withMessage('Debe ser un correo válido'),
  body('contraseña')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres')
];

const registerValidation = [
  body('nombre_completo')
    .isLength({ min: 2, max: 255 })
    .withMessage('El nombre debe tener entre 2 y 255 caracteres'),
  body('correo')
    .isEmail()
    .normalizeEmail()
    .withMessage('Debe ser un correo válido'),
  body('contraseña')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('telefono')
    .optional()
    .isMobilePhone('es-BO')
    .withMessage('Debe ser un número de teléfono válido'),
  body('rol')
    .isIn(['alumno', 'padre'])
    .withMessage('El rol debe ser alumno o padre')
];

// POST /api/auth/login
router.post('/login', loginValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Datos de entrada inválidos',
        details: errors.array()
      });
    }

    const { correo, contraseña } = req.body;

    // Buscar usuario por correo
    const userResult = await query(`
      SELECT u.id, u.nombre_completo, u.correo, u.hash_contraseña, 
             u.telefono, u.activo, r.nombre as rol
      FROM usuarios u
      INNER JOIN roles r ON u.rol_id = r.id
      WHERE u.correo = $1
    `, [correo]);

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
        code: 'INVALID_CREDENTIALS'
      });
    }

    const user = userResult.rows[0];

    if (!user.activo) {
      return res.status(401).json({
        error: 'Cuenta inactiva. Contacte al administrador',
        code: 'ACCOUNT_INACTIVE'
      });
    }

    // Verificar contraseña
    const validPassword = await bcrypt.compare(contraseña, user.hash_contraseña);
    if (!validPassword) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Generar JWT token
    const token = jwt.sign(
      { 
        userId: user.id,
        correo: user.correo,
        rol: user.rol
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login exitoso',
      token,
      user: {
        id: user.id,
        nombre_completo: user.nombre_completo,
        correo: user.correo,
        telefono: user.telefono,
        rol: user.rol
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      code: 'INTERNAL_ERROR'
    });
  }
});

// POST /api/auth/register
router.post('/register', registerValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Datos de entrada inválidos',
        details: errors.array()
      });
    }

    const { nombre_completo, correo, contraseña, telefono, rol } = req.body;

    // Verificar si el correo ya existe
    const existingUser = await query(
      'SELECT id FROM usuarios WHERE correo = $1',
      [correo]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'El correo ya está registrado',
        code: 'EMAIL_EXISTS'
      });
    }

    // Obtener ID del rol
    const roleResult = await query(
      'SELECT id FROM roles WHERE nombre = $1',
      [rol]
    );

    if (roleResult.rows.length === 0) {
      return res.status(400).json({
        error: 'Rol inválido',
        code: 'INVALID_ROLE'
      });
    }

    // Hash de la contraseña
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(contraseña, saltRounds);

    // Insertar nuevo usuario
    const newUserResult = await query(`
      INSERT INTO usuarios (nombre_completo, correo, hash_contraseña, telefono, rol_id)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, nombre_completo, correo, telefono
    `, [nombre_completo, correo, hashedPassword, telefono, roleResult.rows[0].id]);

    const newUser = newUserResult.rows[0];

    // Generar token para el nuevo usuario
    const token = jwt.sign(
      { 
        userId: newUser.id,
        correo: newUser.correo,
        rol: rol
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      token,
      user: {
        id: newUser.id,
        nombre_completo: newUser.nombre_completo,
        correo: newUser.correo,
        telefono: newUser.telefono,
        rol: rol
      }
    });

  } catch (error) {
    console.error('Error en register:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      code: 'INTERNAL_ERROR'
    });
  }
});

// GET /api/auth/profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const userResult = await query(`
      SELECT u.id, u.nombre_completo, u.correo, u.telefono, 
             u.creado_en, r.nombre as rol
      FROM usuarios u
      INNER JOIN roles r ON u.rol_id = r.id
      WHERE u.id = $1
    `, [req.user.id]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Usuario no encontrado',
        code: 'USER_NOT_FOUND'
      });
    }

    const user = userResult.rows[0];

    res.json({
      user: {
        id: user.id,
        nombre_completo: user.nombre_completo,
        correo: user.correo,
        telefono: user.telefono,
        rol: user.rol,
        creado_en: user.creado_en
      }
    });

  } catch (error) {
    console.error('Error obteniendo perfil:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      code: 'INTERNAL_ERROR'
    });
  }
});

// POST /api/auth/logout
router.post('/logout', authenticateToken, (req, res) => {
  // En una implementación más robusta, aquí se podría invalidar el token
  // agregándolo a una lista negra en Redis o base de datos
  res.json({
    message: 'Logout exitoso'
  });
});

module.exports = router;

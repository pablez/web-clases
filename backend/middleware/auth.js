const jwt = require('jsonwebtoken');
const { query } = require('../config/database');

// Middleware para verificar JWT token
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ 
      error: 'Token de acceso requerido',
      code: 'NO_TOKEN'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Verificar que el usuario aún existe y está activo
    const userResult = await query(
      'SELECT id, correo, rol_id, activo FROM usuarios WHERE id = $1',
      [decoded.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ 
        error: 'Usuario no encontrado',
        code: 'USER_NOT_FOUND'
      });
    }

    const user = userResult.rows[0];
    if (!user.activo) {
      return res.status(401).json({ 
        error: 'Usuario inactivo',
        code: 'USER_INACTIVE'
      });
    }

    // Obtener información del rol
    const roleResult = await query(
      'SELECT nombre FROM roles WHERE id = $1',
      [user.rol_id]
    );

    req.user = {
      id: user.id,
      correo: user.correo,
      rol: roleResult.rows[0]?.nombre || 'sin_rol',
      rolId: user.rol_id
    };

    next();
  } catch (error) {
    console.error('Error en authenticateToken:', error);
    return res.status(403).json({ 
      error: 'Token inválido',
      code: 'INVALID_TOKEN'
    });
  }
};

// Middleware para verificar roles específicos
const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Usuario no autenticado',
        code: 'NOT_AUTHENTICATED'
      });
    }

    const userRole = req.user.rol;
    
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ 
        error: `Acceso denegado. Se requiere rol: ${allowedRoles.join(' o ')}`,
        code: 'INSUFFICIENT_PERMISSIONS',
        userRole: userRole,
        requiredRoles: allowedRoles
      });
    }

    next();
  };
};

// Middleware específicos por rol
const requireAdmin = requireRole(['admin']);
const requireAlumnoOrPadre = requireRole(['alumno', 'padre']);
const requireAlumnoOrAdmin = requireRole(['alumno', 'admin']);
const requirePadreOrAdmin = requireRole(['padre', 'admin']);

module.exports = {
  authenticateToken,
  requireRole,
  requireAdmin,
  requireAlumnoOrPadre,
  requireAlumnoOrAdmin,
  requirePadreOrAdmin
};

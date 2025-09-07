const express = require('express');
const { body, query: queryValidator, validationResult } = require('express-validator');
const { query } = require('../config/database');
const { authenticateToken, requireAdmin, requireAlumnoOrAdmin } = require('../middleware/auth');

const router = express.Router();

// Validaciones
const createCursoValidation = [
  body('titulo')
    .isLength({ min: 5, max: 255 })
    .withMessage('El título debe tener entre 5 y 255 caracteres'),
  body('descripcion')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('La descripción no puede exceder 1000 caracteres'),
  body('precio')
    .isFloat({ min: 0 })
    .withMessage('El precio debe ser un número positivo'),
  body('duracion_minutos')
    .isInt({ min: 30, max: 480 })
    .withMessage('La duración debe estar entre 30 y 480 minutos'),
  body('categoria')
    .isLength({ min: 2, max: 64 })
    .withMessage('La categoría es requerida'),
  body('nivel')
    .isIn(['basico', 'intermedio', 'avanzado'])
    .withMessage('El nivel debe ser básico, intermedio o avanzado'),
  body('cupos')
    .isInt({ min: 1, max: 100 })
    .withMessage('Los cupos deben estar entre 1 y 100'),
  body('profesor_id')
    .optional()
    .isUUID()
    .withMessage('El ID del profesor debe ser un UUID válido')
];

// GET /api/cursos - Listar cursos con filtros
router.get('/', [
  queryValidator('categoria').optional().isLength({ min: 1 }),
  queryValidator('nivel').optional().isIn(['basico', 'intermedio', 'avanzado']),
  queryValidator('activo').optional().isBoolean(),
  queryValidator('limit').optional().isInt({ min: 1, max: 100 }),
  queryValidator('offset').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Parámetros inválidos',
        details: errors.array()
      });
    }

    const { categoria, nivel, activo = true, limit = 20, offset = 0 } = req.query;

    let whereConditions = ['c.activo = $1'];
    let queryParams = [activo];
    let paramCount = 1;

    if (categoria) {
      paramCount++;
      whereConditions.push(`c.categoria = $${paramCount}`);
      queryParams.push(categoria);
    }

    if (nivel) {
      paramCount++;
      whereConditions.push(`c.nivel = $${paramCount}`);
      queryParams.push(nivel);
    }

    const whereClause = whereConditions.join(' AND ');

    const cursosResult = await query(`
      SELECT 
        c.id, c.titulo, c.descripcion, c.precio, c.duracion_minutos,
        c.categoria, c.nivel, c.cupos, c.activo, c.creado_en,
        u.nombre_completo as profesor_nombre,
        (SELECT COUNT(*) FROM inscripciones i WHERE i.curso_id = c.id AND i.estado = 'activo') as inscritos
      FROM cursos c
      LEFT JOIN usuarios u ON c.profesor_id = u.id
      WHERE ${whereClause}
      ORDER BY c.creado_en DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `, [...queryParams, limit, offset]);

    // Obtener el total de cursos para paginación
    const totalResult = await query(`
      SELECT COUNT(*) as total
      FROM cursos c
      WHERE ${whereClause}
    `, queryParams);

    const total = parseInt(totalResult.rows[0].total);

    res.json({
      cursos: cursosResult.rows,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error obteniendo cursos:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      code: 'INTERNAL_ERROR'
    });
  }
});

// GET /api/cursos/:id - Obtener curso específico
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const cursoResult = await query(`
      SELECT 
        c.id, c.titulo, c.descripcion, c.precio, c.duracion_minutos,
        c.categoria, c.nivel, c.cupos, c.activo, c.creado_en, c.actualizado_en,
        u.id as profesor_id, u.nombre_completo as profesor_nombre, u.correo as profesor_correo,
        (SELECT COUNT(*) FROM inscripciones i WHERE i.curso_id = c.id AND i.estado = 'activo') as inscritos
      FROM cursos c
      LEFT JOIN usuarios u ON c.profesor_id = u.id
      WHERE c.id = $1
    `, [id]);

    if (cursoResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Curso no encontrado',
        code: 'COURSE_NOT_FOUND'
      });
    }

    // Obtener horarios del curso
    const horariosResult = await query(`
      SELECT id, dia_semana, hora_inicio, duracion_minutos, ubicacion
      FROM horarios
      WHERE curso_id = $1 AND activo = true
      ORDER BY 
        CASE dia_semana
          WHEN 'LUN' THEN 1
          WHEN 'MAR' THEN 2
          WHEN 'MIE' THEN 3
          WHEN 'JUE' THEN 4
          WHEN 'VIE' THEN 5
          WHEN 'SAB' THEN 6
          WHEN 'DOM' THEN 7
        END,
        hora_inicio
    `, [id]);

    const curso = cursoResult.rows[0];
    curso.horarios = horariosResult.rows;

    res.json({ curso });

  } catch (error) {
    console.error('Error obteniendo curso:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      code: 'INTERNAL_ERROR'
    });
  }
});

// POST /api/cursos - Crear nuevo curso (solo admin)
router.post('/', authenticateToken, requireAdmin, createCursoValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Datos de entrada inválidos',
        details: errors.array()
      });
    }

    const {
      titulo, descripcion, precio, duracion_minutos,
      categoria, nivel, cupos, profesor_id
    } = req.body;

    // Verificar que el profesor existe si se proporciona
    if (profesor_id) {
      const profesorResult = await query(
        'SELECT id FROM usuarios WHERE id = $1 AND activo = true',
        [profesor_id]
      );

      if (profesorResult.rows.length === 0) {
        return res.status(400).json({
          error: 'Profesor no encontrado o inactivo',
          code: 'TEACHER_NOT_FOUND'
        });
      }
    }

    const cursoResult = await query(`
      INSERT INTO cursos (titulo, descripcion, precio, duracion_minutos, categoria, nivel, cupos, profesor_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, titulo, descripcion, precio, duracion_minutos, categoria, nivel, cupos, creado_en
    `, [titulo, descripcion, precio, duracion_minutos, categoria, nivel, cupos, profesor_id]);

    res.status(201).json({
      message: 'Curso creado exitosamente',
      curso: cursoResult.rows[0]
    });

  } catch (error) {
    console.error('Error creando curso:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      code: 'INTERNAL_ERROR'
    });
  }
});

// PUT /api/cursos/:id - Actualizar curso (solo admin)
router.put('/:id', authenticateToken, requireAdmin, createCursoValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Datos de entrada inválidos',
        details: errors.array()
      });
    }

    const { id } = req.params;
    const {
      titulo, descripcion, precio, duracion_minutos,
      categoria, nivel, cupos, profesor_id
    } = req.body;

    // Verificar que el curso existe
    const existingCourse = await query('SELECT id FROM cursos WHERE id = $1', [id]);
    if (existingCourse.rows.length === 0) {
      return res.status(404).json({
        error: 'Curso no encontrado',
        code: 'COURSE_NOT_FOUND'
      });
    }

    // Verificar profesor si se proporciona
    if (profesor_id) {
      const profesorResult = await query(
        'SELECT id FROM usuarios WHERE id = $1 AND activo = true',
        [profesor_id]
      );

      if (profesorResult.rows.length === 0) {
        return res.status(400).json({
          error: 'Profesor no encontrado o inactivo',
          code: 'TEACHER_NOT_FOUND'
        });
      }
    }

    const cursoResult = await query(`
      UPDATE cursos 
      SET titulo = $1, descripcion = $2, precio = $3, duracion_minutos = $4,
          categoria = $5, nivel = $6, cupos = $7, profesor_id = $8,
          actualizado_en = NOW()
      WHERE id = $9
      RETURNING id, titulo, descripcion, precio, duracion_minutos, categoria, nivel, cupos, actualizado_en
    `, [titulo, descripcion, precio, duracion_minutos, categoria, nivel, cupos, profesor_id, id]);

    res.json({
      message: 'Curso actualizado exitosamente',
      curso: cursoResult.rows[0]
    });

  } catch (error) {
    console.error('Error actualizando curso:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      code: 'INTERNAL_ERROR'
    });
  }
});

// DELETE /api/cursos/:id - Eliminar curso (solo admin)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si hay inscripciones activas
    const inscripcionesResult = await query(
      'SELECT COUNT(*) as count FROM inscripciones WHERE curso_id = $1 AND estado = $2',
      [id, 'activo']
    );

    const inscripcionesActivas = parseInt(inscripcionesResult.rows[0].count);

    if (inscripcionesActivas > 0) {
      return res.status(400).json({
        error: `No se puede eliminar el curso. Tiene ${inscripcionesActivas} inscripciones activas`,
        code: 'COURSE_HAS_ACTIVE_ENROLLMENTS'
      });
    }

    // Marcar como inactivo en lugar de eliminar
    const cursoResult = await query(
      'UPDATE cursos SET activo = false, actualizado_en = NOW() WHERE id = $1 RETURNING id, titulo',
      [id]
    );

    if (cursoResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Curso no encontrado',
        code: 'COURSE_NOT_FOUND'
      });
    }

    res.json({
      message: 'Curso desactivado exitosamente',
      curso: cursoResult.rows[0]
    });

  } catch (error) {
    console.error('Error eliminando curso:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      code: 'INTERNAL_ERROR'
    });
  }
});

module.exports = router;

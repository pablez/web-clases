-- Datos de ejemplo para la aplicación Cursos de Apoyo Escolar y Programación
-- Ejecutar después de schema.sql

-- Insertar roles básicos
INSERT INTO roles (nombre, descripcion) VALUES
('admin', 'Administrador del sistema con acceso completo'),
('alumno', 'Estudiante inscrito en cursos'),
('padre', 'Padre o tutor de estudiantes');

-- Variables para IDs de roles (simuladas con UUIDs fijos para este ejemplo)
-- En producción, usar: SELECT id FROM roles WHERE nombre = 'admin';

-- Insertar usuarios de ejemplo
-- Admin
INSERT INTO usuarios (nombre_completo, correo, hash_contraseña, telefono, rol_id) 
SELECT 'Administrador Sistema', 'admin@cursos.com', '$2a$10$placeholder_hash_admin', '70000000', id 
FROM roles WHERE nombre = 'admin';

-- Profesor
INSERT INTO usuarios (nombre_completo, correo, hash_contraseña, telefono, rol_id) 
SELECT 'Prof. María García', 'maria.garcia@cursos.com', '$2a$10$placeholder_hash_prof', '70111111', id 
FROM roles WHERE nombre = 'admin';

-- Estudiantes
INSERT INTO usuarios (nombre_completo, correo, hash_contraseña, telefono, rol_id) 
SELECT 'Juan Pérez', 'juan.perez@email.com', '$2a$10$placeholder_hash_juan', '70222222', id 
FROM roles WHERE nombre = 'alumno';

INSERT INTO usuarios (nombre_completo, correo, hash_contraseña, telefono, rol_id) 
SELECT 'Ana López', 'ana.lopez@email.com', '$2a$10$placeholder_hash_ana', '70333333', id 
FROM roles WHERE nombre = 'alumno';

INSERT INTO usuarios (nombre_completo, correo, hash_contraseña, telefono, rol_id) 
SELECT 'Luis Morales', 'luis.morales@email.com', '$2a$10$placeholder_hash_luis', '70444444', id 
FROM roles WHERE nombre = 'alumno';

-- Padre
INSERT INTO usuarios (nombre_completo, correo, hash_contraseña, telefono, rol_id) 
SELECT 'Carlos Pérez Sr.', 'carlos.perez@email.com', '$2a$10$placeholder_hash_carlos', '70555555', id 
FROM roles WHERE nombre = 'padre';

-- Relación padre-hijo
INSERT INTO padres_hijos (padre_id, hijo_id)
SELECT p.id, h.id 
FROM usuarios p, usuarios h 
WHERE p.correo = 'carlos.perez@email.com' 
AND h.correo = 'juan.perez@email.com';

-- Insertar promociones
INSERT INTO promociones (codigo, descripcion, tipo, valor, activo, inicio_en, fin_en) VALUES
('2X1_SABADOS', 'Promoción 2x1 sábados por la mañana', '2x1', 0, TRUE, '2025-09-01 00:00:00', '2025-12-31 23:59:59'),
('DESC_HERMANOS', 'Descuento por hermanos 15%', 'porcentaje', 15.00, TRUE, '2025-09-01 00:00:00', '2025-12-31 23:59:59'),
('PROMO_VERANO', 'Descuento fijo de 20 Bs', 'fijo', 20.00, TRUE, '2025-09-01 00:00:00', '2025-11-30 23:59:59');

-- Insertar paquetes de clases
INSERT INTO paquetes (nombre, cantidad_clases, duracion_clase_minutos, precio, promocion_id) VALUES
('8 clases de 1 hora', 8, 60, 140.00, NULL),
('8 clases de 2 horas', 8, 120, 240.00, NULL),
('12 clases de 1 hora', 12, 60, 200.00, NULL),
('12 clases de 2 horas', 12, 120, 320.00, NULL),
('20 clases de 1 hora', 20, 60, 300.00, NULL),
('20 clases de 2 horas', 20, 120, 380.00, NULL),
('Clase individual 1h', 1, 60, 20.00, NULL),
('Clase individual 2h', 1, 120, 30.00, NULL);

-- Insertar cursos
INSERT INTO cursos (titulo, descripcion, precio, duracion_minutos, categoria, nivel, cupos, profesor_id) 
SELECT 
    'Matemáticas Básicas',
    'Curso de apoyo en matemáticas para estudiantes de secundaria. Álgebra, geometría y aritmética.',
    20.00,
    60,
    'matematicas',
    'basico',
    15,
    u.id
FROM usuarios u WHERE u.correo = 'maria.garcia@cursos.com';

INSERT INTO cursos (titulo, descripcion, precio, duracion_minutos, categoria, nivel, cupos, profesor_id) 
SELECT 
    'Programación en Python',
    'Introducción a la programación con Python. Desde variables hasta estructuras de datos.',
    25.00,
    120,
    'programacion',
    'basico',
    10,
    u.id
FROM usuarios u WHERE u.correo = 'maria.garcia@cursos.com';

INSERT INTO cursos (titulo, descripcion, precio, duracion_minutos, categoria, nivel, cupos, profesor_id) 
SELECT 
    'Física para Bachillerato',
    'Preparación para exámenes de física de bachillerato. Mecánica, termodinámica y electromagnetismo.',
    22.00,
    90,
    'fisica',
    'intermedio',
    12,
    u.id
FROM usuarios u WHERE u.correo = 'maria.garcia@cursos.com';

INSERT INTO cursos (titulo, descripcion, precio, duracion_minutos, categoria, nivel, cupos, profesor_id) 
SELECT 
    'Inglés Conversacional',
    'Práctica de conversación en inglés para estudiantes de nivel intermedio.',
    18.00,
    60,
    'idiomas',
    'intermedio',
    8,
    u.id
FROM usuarios u WHERE u.correo = 'maria.garcia@cursos.com';

-- Insertar horarios para los cursos
INSERT INTO horarios (curso_id, dia_semana, hora_inicio, duracion_minutos, ubicacion)
SELECT c.id, 'SAB', '09:00:00', 60, 'Aula 101'
FROM cursos c WHERE c.titulo = 'Matemáticas Básicas';

INSERT INTO horarios (curso_id, dia_semana, hora_inicio, duracion_minutos, ubicacion)
SELECT c.id, 'SAB', '10:30:00', 120, 'Lab de Computación'
FROM cursos c WHERE c.titulo = 'Programación en Python';

INSERT INTO horarios (curso_id, dia_semana, hora_inicio, duracion_minutos, ubicacion)
SELECT c.id, 'LUN', '16:00:00', 90, 'Aula 102'
FROM cursos c WHERE c.titulo = 'Física para Bachillerato';

INSERT INTO horarios (curso_id, dia_semana, hora_inicio, duracion_minutos, ubicacion)
SELECT c.id, 'MIE', '17:30:00', 60, 'Aula 103'
FROM cursos c WHERE c.titulo = 'Inglés Conversacional';

-- Insertar inscripciones de ejemplo
INSERT INTO inscripciones (usuario_id, curso_id, paquete_id, estado, fecha_inicio, fecha_fin, clases_restantes)
SELECT 
    u.id,
    c.id,
    p.id,
    'activo',
    '2025-09-01',
    '2025-11-30',
    8
FROM usuarios u, cursos c, paquetes p
WHERE u.correo = 'juan.perez@email.com' 
AND c.titulo = 'Matemáticas Básicas'
AND p.nombre = '8 clases de 1 hora';

INSERT INTO inscripciones (usuario_id, curso_id, paquete_id, estado, fecha_inicio, fecha_fin, clases_restantes)
SELECT 
    u.id,
    c.id,
    p.id,
    'activo',
    '2025-09-01',
    '2025-12-15',
    12
FROM usuarios u, cursos c, paquetes p
WHERE u.correo = 'ana.lopez@email.com' 
AND c.titulo = 'Programación en Python'
AND p.nombre = '12 clases de 2 horas';

-- Insertar registro de asistencia
INSERT INTO asistencia (inscripcion_id, fecha, estado, marcado_por, nota)
SELECT 
    i.id,
    '2025-09-07',
    'presente',
    prof.id,
    'Primera clase del curso'
FROM inscripciones i, usuarios prof, usuarios alumno, cursos c
WHERE alumno.correo = 'juan.perez@email.com'
AND c.titulo = 'Matemáticas Básicas'
AND prof.correo = 'maria.garcia@cursos.com'
AND i.usuario_id = alumno.id
AND i.curso_id = c.id;

-- Insertar pagos
INSERT INTO pagos (inscripcion_id, monto, metodo, estado, referencia, pagado_en)
SELECT 
    i.id,
    140.00,
    'transferencia_bancaria',
    'completado',
    'TRF-20250901-001',
    '2025-09-01 14:30:00'
FROM inscripciones i, usuarios u, cursos c
WHERE u.correo = 'juan.perez@email.com'
AND c.titulo = 'Matemáticas Básicas'
AND i.usuario_id = u.id
AND i.curso_id = c.id;

INSERT INTO pagos (inscripcion_id, monto, metodo, estado, referencia, pagado_en)
SELECT 
    i.id,
    320.00,
    'qr_simple',
    'completado',
    'QR-20250901-002',
    '2025-09-01 16:15:00'
FROM inscripciones i, usuarios u, cursos c
WHERE u.correo = 'ana.lopez@email.com'
AND c.titulo = 'Programación en Python'
AND i.usuario_id = u.id
AND i.curso_id = c.id;

-- Actualizar estadísticas
UPDATE inscripciones SET clases_restantes = clases_restantes - 1 
WHERE id IN (
    SELECT i.id FROM inscripciones i 
    INNER JOIN asistencia a ON i.id = a.inscripcion_id 
    WHERE a.estado = 'presente'
);

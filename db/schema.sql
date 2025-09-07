-- Schema para la aplicación Cursos de Apoyo Escolar y Programación
-- Base de datos: PostgreSQL
-- Basado en: er_diagram.puml

-- Extensión para UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabla de Roles
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(32) NOT NULL UNIQUE,
    descripcion TEXT,
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de Usuarios
CREATE TABLE usuarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre_completo VARCHAR(255) NOT NULL,
    correo VARCHAR(255) NOT NULL UNIQUE,
    hash_contraseña VARCHAR(255) NOT NULL,
    telefono VARCHAR(32),
    rol_id UUID NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (rol_id) REFERENCES roles(id) ON DELETE RESTRICT
);

-- Tabla de relación Padres-Hijos
CREATE TABLE padres_hijos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    padre_id UUID NOT NULL,
    hijo_id UUID NOT NULL,
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (padre_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (hijo_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    UNIQUE(padre_id, hijo_id)
);

-- Tabla de Promociones
CREATE TABLE promociones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    codigo VARCHAR(64) NOT NULL UNIQUE,
    descripcion TEXT,
    tipo VARCHAR(32) NOT NULL CHECK (tipo IN ('porcentaje', 'fijo', '2x1', 'personalizado')),
    valor NUMERIC(10,2) DEFAULT 0,
    activo BOOLEAN DEFAULT TRUE,
    inicio_en TIMESTAMPTZ,
    fin_en TIMESTAMPTZ,
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de Paquetes
CREATE TABLE paquetes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(128) NOT NULL,
    cantidad_clases INTEGER NOT NULL CHECK (cantidad_clases > 0),
    duracion_clase_minutos INTEGER NOT NULL CHECK (duracion_clase_minutos > 0),
    precio NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    promocion_id UUID,
    activo BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (promocion_id) REFERENCES promociones(id) ON DELETE SET NULL
);

-- Tabla de Cursos
CREATE TABLE cursos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
    duracion_minutos INTEGER NOT NULL CHECK (duracion_minutos > 0),
    categoria VARCHAR(64) NOT NULL,
    nivel VARCHAR(32) NOT NULL CHECK (nivel IN ('basico', 'intermedio', 'avanzado')),
    cupos INTEGER NOT NULL CHECK (cupos > 0),
    profesor_id UUID,
    activo BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (profesor_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- Tabla de Horarios
CREATE TABLE horarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    curso_id UUID NOT NULL,
    dia_semana VARCHAR(16) NOT NULL CHECK (dia_semana IN ('LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB', 'DOM')),
    hora_inicio TIME NOT NULL,
    duracion_minutos INTEGER NOT NULL CHECK (duracion_minutos > 0),
    ubicacion VARCHAR(255),
    activo BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (curso_id) REFERENCES cursos(id) ON DELETE CASCADE
);

-- Tabla de Inscripciones
CREATE TABLE inscripciones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id UUID NOT NULL,
    curso_id UUID NOT NULL,
    paquete_id UUID,
    estado VARCHAR(32) NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'pausado', 'cancelado', 'finalizado')),
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE,
    clases_restantes INTEGER DEFAULT 0,
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (curso_id) REFERENCES cursos(id) ON DELETE CASCADE,
    FOREIGN KEY (paquete_id) REFERENCES paquetes(id) ON DELETE SET NULL,
    UNIQUE(usuario_id, curso_id)
);

-- Tabla de Asistencia
CREATE TABLE asistencia (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inscripcion_id UUID NOT NULL,
    fecha DATE NOT NULL,
    estado VARCHAR(32) NOT NULL CHECK (estado IN ('presente', 'ausente', 'justificado')),
    marcado_por UUID,
    nota TEXT,
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (inscripcion_id) REFERENCES inscripciones(id) ON DELETE CASCADE,
    FOREIGN KEY (marcado_por) REFERENCES usuarios(id) ON DELETE SET NULL,
    UNIQUE(inscripcion_id, fecha)
);

-- Tabla de Pagos
CREATE TABLE pagos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inscripcion_id UUID NOT NULL,
    monto NUMERIC(10,2) NOT NULL CHECK (monto > 0),
    metodo VARCHAR(64) NOT NULL,
    estado VARCHAR(32) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'completado', 'fallido', 'reembolsado')),
    referencia VARCHAR(128),
    comprobante_url VARCHAR(500),
    pagado_en TIMESTAMPTZ,
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (inscripcion_id) REFERENCES inscripciones(id) ON DELETE CASCADE
);

-- Índices para optimizar consultas
CREATE INDEX idx_usuarios_correo ON usuarios(correo);
CREATE INDEX idx_usuarios_rol ON usuarios(rol_id);
CREATE INDEX idx_cursos_categoria ON cursos(categoria);
CREATE INDEX idx_cursos_nivel ON cursos(nivel);
CREATE INDEX idx_cursos_profesor ON cursos(profesor_id);
CREATE INDEX idx_inscripciones_usuario ON inscripciones(usuario_id);
CREATE INDEX idx_inscripciones_curso ON inscripciones(curso_id);
CREATE INDEX idx_asistencia_inscripcion ON asistencia(inscripcion_id);
CREATE INDEX idx_asistencia_fecha ON asistencia(fecha);
CREATE INDEX idx_pagos_inscripcion ON pagos(inscripcion_id);
CREATE INDEX idx_horarios_curso ON horarios(curso_id);
CREATE INDEX idx_padres_hijos_padre ON padres_hijos(padre_id);
CREATE INDEX idx_padres_hijos_hijo ON padres_hijos(hijo_id);

-- Triggers para actualizar timestamp
CREATE OR REPLACE FUNCTION actualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.actualizado_en = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_usuarios_timestamp
    BEFORE UPDATE ON usuarios
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_timestamp();

CREATE TRIGGER trigger_cursos_timestamp
    BEFORE UPDATE ON cursos
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_timestamp();

CREATE TRIGGER trigger_inscripciones_timestamp
    BEFORE UPDATE ON inscripciones
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_timestamp();

CREATE TRIGGER trigger_promociones_timestamp
    BEFORE UPDATE ON promociones
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_timestamp();

CREATE TRIGGER trigger_paquetes_timestamp
    BEFORE UPDATE ON paquetes
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_timestamp();

CREATE TRIGGER trigger_pagos_timestamp
    BEFORE UPDATE ON pagos
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_timestamp();

-- Comentarios en las tablas
COMMENT ON TABLE roles IS 'Roles del sistema: admin, alumno, padre';
COMMENT ON TABLE usuarios IS 'Usuarios del sistema con sus roles asignados';
COMMENT ON TABLE padres_hijos IS 'Relación entre padres e hijos en el sistema';
COMMENT ON TABLE cursos IS 'Catálogo de cursos disponibles';
COMMENT ON TABLE paquetes IS 'Paquetes de clases con diferentes duraciones y precios';
COMMENT ON TABLE inscripciones IS 'Inscripciones de usuarios a cursos específicos';
COMMENT ON TABLE asistencia IS 'Registro de asistencia por inscripción y fecha';
COMMENT ON TABLE pagos IS 'Registro de pagos realizados por inscripciones';
COMMENT ON TABLE promociones IS 'Promociones y descuentos aplicables';
COMMENT ON TABLE horarios IS 'Horarios de clases por curso';

# Guía de Base de Datos - PostgreSQL

## Configuración inicial de PostgreSQL

### 1. Instalar PostgreSQL
- **Windows:** Descargar desde https://www.postgresql.org/download/windows/
- **macOS:** `brew install postgresql`
- **Linux:** `sudo apt-get install postgresql postgresql-contrib`

### 2. Crear base de datos
```sql
-- Conectar como superusuario
psql -U postgres

-- Crear base de datos
CREATE DATABASE cursos_db;

-- Crear usuario (opcional)
CREATE USER cursos_user WITH ENCRYPTED PASSWORD 'tu_contraseña';
GRANT ALL PRIVILEGES ON DATABASE cursos_db TO cursos_user;

-- Salir
\q
```

### 3. Configurar variables de entorno
```bash
# Copiar el archivo de ejemplo
cp .env.example .env

# Editar .env con tus credenciales
# DATABASE_URL=postgresql://postgres:tu_contraseña@localhost:5432/cursos_db
```

### 4. Ejecutar migraciones
```bash
# Instalar dependencias si no están instaladas
npm install

# Ejecutar script de migración
npm run db:migrate

# O manualmente:
node scripts/migrate.js
```

## Estructura de la base de datos

### Tablas principales:
- **roles** - Roles del sistema (admin, alumno, padre)
- **usuarios** - Usuarios con sus roles asignados
- **padres_hijos** - Relación entre padres e hijos
- **cursos** - Catálogo de cursos disponibles
- **paquetes** - Paquetes de clases con precios
- **promociones** - Promociones y descuentos
- **inscripciones** - Inscripciones de usuarios a cursos
- **asistencia** - Registro de asistencia por clase
- **pagos** - Registro de pagos realizados
- **horarios** - Horarios de clases por curso

### Datos de ejemplo incluidos:
- 3 roles básicos (admin, alumno, padre)
- 1 administrador y 1 profesor
- 3 estudiantes y 1 padre
- 4 cursos de ejemplo (matemáticas, programación, física, inglés)
- 8 paquetes de clases estándar
- 3 promociones (2x1 sábados, descuento hermanos, promo verano)
- Ejemplos de inscripciones, asistencia y pagos

## Comandos útiles

### Scripts npm disponibles:
```bash
npm run db:migrate    # Ejecutar migraciones
npm run db:seed      # Solo ejecutar seeds (próximamente)
```

### Comandos psql útiles:
```sql
-- Ver todas las tablas
\dt

-- Describir una tabla
\d usuarios

-- Ver datos de una tabla
SELECT * FROM usuarios LIMIT 5;

-- Verificar conexiones
SELECT count(*) FROM pg_stat_activity;
```

## Troubleshooting

### Error: "could not connect to server"
1. Verificar que PostgreSQL esté ejecutándose:
   ```bash
   # Windows (Services)
   services.msc > PostgreSQL

   # macOS/Linux
   brew services start postgresql
   # o
   sudo service postgresql start
   ```

2. Verificar puerto (por defecto 5432):
   ```bash
   netstat -an | grep 5432
   ```

### Error: "database does not exist"
```sql
-- Crear la base de datos manualmente
psql -U postgres
CREATE DATABASE cursos_db;
```

### Error: "authentication failed"
- Verificar usuario y contraseña en DATABASE_URL
- Revisar archivo pg_hba.conf para métodos de autenticación

### Error durante migración:
```bash
# Ver logs detallados
node scripts/migrate.js

# Verificar que schema.sql existe
ls -la db/schema.sql

# Conectar manualmente y ejecutar
psql -U postgres -d cursos_db -f db/schema.sql
```

## Backup y Restore

### Backup
```bash
pg_dump -U postgres cursos_db > backup.sql
```

### Restore
```bash
psql -U postgres cursos_db < backup.sql
```

## Conectores alternativos

Si prefieres usar un cliente gráfico:
- **pgAdmin** (oficial)
- **DBeaver** (multiplataforma)
- **TablePlus** (macOS/Windows)
- **DataGrip** (JetBrains)

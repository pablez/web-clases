# Configuración Rápida de PostgreSQL para Windows

## Opción 1: Instalar PostgreSQL localmente (Recomendado)

### Paso 1: Descargar e instalar PostgreSQL
1. Ve a: https://www.postgresql.org/download/windows/
2. Descarga la versión más reciente (15.x o 16.x)
3. Ejecuta el instalador:
   - **Puerto:** 5432 (por defecto)
   - **Contraseña de postgres:** Elige una simple como `123456` para desarrollo
   - **Locale:** Spanish, Bolivia o English, United States

### Paso 2: Verificar la instalación
```cmd
# Abrir cmd como administrador y ejecutar:
psql --version
```

### Paso 3: Crear la base de datos
```cmd
# Conectar a PostgreSQL (pedirá la contraseña que configuraste)
psql -U postgres

# Una vez conectado, ejecutar estos comandos SQL:
CREATE DATABASE cursos_db;
\q
```

### Paso 4: Configurar el archivo .env
Edita el archivo `.env` que ya creé con tu contraseña:
```
DATABASE_URL=postgresql://postgres:TU_CONTRASEÑA@localhost:5432/cursos_db
```

### Paso 5: Probar la conexión
```cmd
cd backend
npm run db:migrate
```

---

## Opción 2: PostgreSQL con Docker (Alternativo)

Si prefieres usar Docker:

```cmd
# Ejecutar PostgreSQL en container
docker run --name postgres-cursos -e POSTGRES_PASSWORD=123456 -e POSTGRES_DB=cursos_db -p 5432:5432 -d postgres:15

# El DATABASE_URL sería:
# postgresql://postgres:123456@localhost:5432/cursos_db
```

---

## Opción 3: Base de datos en la nube (Para pruebas rápidas)

### ElephantSQL (Gratis hasta 20MB)
1. Ve a: https://www.elephantsql.com/
2. Crea cuenta gratuita
3. Crea una instancia "Tiny Turtle" (gratis)
4. Copia la URL de conexión al .env

### Render PostgreSQL (Gratis por 90 días)
1. Ve a: https://render.com/
2. Crea cuenta y una base de datos PostgreSQL
3. Copia la External Database URL al .env

---

## Troubleshooting común

### Error: "psql: command not found"
PostgreSQL no está en el PATH. Busca psql.exe en:
```
C:\Program Files\PostgreSQL\[version]\bin\psql.exe
```

### Error: "password authentication failed"
Verifica la contraseña en el DATABASE_URL del .env

### Error: "database does not exist"
Crea la base de datos manualmente:
```sql
psql -U postgres
CREATE DATABASE cursos_db;
```

### Error: "port 5432 already in use"
Otro servicio está usando el puerto. Cambia el puerto en postgresql.conf o para el servicio conflictivo.

---

## ¿Cuál opción prefieres?
1. **Instalar PostgreSQL localmente** (más control, mejor para desarrollo)
2. **Usar Docker** (más limpio, requiere Docker Desktop)
3. **Base de datos en la nube** (más rápido para empezar, pero con limitaciones)

Dime cuál eliges y te ayudo con los pasos específicos.

# Crear Base de Datos con pgAdmin4

## Pasos en pgAdmin4:

1. **Abrir pgAdmin4**
   - Busca "pgAdmin4" en el menú inicio
   - Se abrirá en tu navegador web

2. **Conectar al servidor PostgreSQL**
   - Expande "Servers" en el panel izquierdo
   - Click en "PostgreSQL 15" (o la versión que tengas)
   - Te pedirá la contraseña maestra de pgAdmin4 (si es la primera vez)
   - Luego te pedirá la contraseña de postgres (que es `1010` según tu .env)

3. **Crear la base de datos**
   - Click derecho en "Databases"
   - Selecciona "Create" > "Database..."
   - En el campo "Database" escribe: `cursos_db`
   - En "Owner" selecciona: `postgres`
   - Click en "Save"

4. **Verificar que se creó**
   - Deberías ver `cursos_db` en la lista de bases de datos
   - Puedes expandirla para ver que está vacía (sin tablas aún)

## Una vez creada la base de datos:

Ejecuta nuevamente la migración:
```cmd
npm run db:migrate
```

Si todo sale bien, verás algo como:
```
✅ Schema ejecutado exitosamente
✅ Seeds ejecutados exitosamente
📊 Tablas creadas:
   - roles
   - usuarios
   - cursos
   - ... etc
🎉 Migración completada exitosamente!
```

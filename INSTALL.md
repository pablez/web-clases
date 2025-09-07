# Guía de Instalación Rápida

## Prerequisitos
- Node.js 16+ 
- PostgreSQL 12+
- Git

## Instalación paso a paso

### 1. Clonar y navegar al proyecto
```powershell
git clone <url-del-repositorio>
cd system32
```

### 2. Configurar Backend
```powershell
cd backend
npm install
copy .env.example .env
# Editar .env con tu configuración de base de datos
npm start
```

### 3. Configurar Frontend (nueva terminal)
```powershell
cd frontend  
npm install
npm run dev
```

### 4. Verificar funcionamiento
- Backend: http://localhost:3000
- Frontend: http://localhost:4321

## Scripts disponibles

### Backend
- `npm start` - Ejecutar servidor en producción
- `npm run dev` - Ejecutar con nodemon (desarrollo)
- `npm test` - Ejecutar tests
- `npm run db:migrate` - Ejecutar migraciones (próximamente)
- `npm run db:seed` - Insertar datos de prueba (próximamente)

### Frontend
- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build para producción
- `npm run preview` - Preview del build

## Estado actual del proyecto
✅ Estructura de carpetas creada
✅ Backend configurado con Express + dependencias
✅ Frontend configurado con Astro + Tailwind
✅ Servidores funcionando en puertos 3000 y 4321
🔄 Próximo: Schema SQL + Rutas API + Autenticación

## Próximos pasos de desarrollo
1. Crear schema SQL basado en er_diagram.puml
2. Implementar rutas de autenticación (/api/auth)
3. Crear modelos y rutas CRUD para usuarios/cursos
4. Implementar middlewares de autorización por rol
5. Crear páginas de dashboard para cada rol

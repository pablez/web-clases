# Nombre del Proyecto

Cursos de Apoyo Escolar y Programación

## Descripción del Proyecto
Una aplicación web para mostrar un catálogo de cursos de apoyo escolar y programación. Los usuarios pueden navegar por los cursos disponibles, ver sus detalles y obtener información clave como el precio, la duración, el horario y la descripción. Además incluye paneles diferenciados para administradores, alumnos y padres.

## Tecnologías Utilizadas
Este proyecto está construido con la siguiente pila de tecnologías:

* **Frontend:** Astro
* **Backend:** Node.js con Express
* **Base de Datos:** PostgreSQL

## Funcionalidades principales
* Mostrar catálogo de cursos con filtros por categoría, nivel y precio.
* Ver detalles de cada curso (título, descripción, precio, duración, profesor, cupos).
* Inscripciones y gestión de paquetes de clases.
* Registro de asistencia y seguimiento del progreso.
* Gestión de promociones y descuentos.
* Dashboards separados para los tres roles (ver sección Roles).

## Precios y paquetes (ampliado)
Ofrecemos paquetes flexibles según la cantidad de clases y la duración. Precios en Bolivianos (Bs).

- Paquetes regulares:
    - 8 clases (1h c/u): 140 Bs
    - 8 clases (2h c/u): 240 Bs
    - 12 clases (1h c/u): 200 Bs
    - 12 clases (2h c/u): 320 Bs
    - 20 clases (1h c/u): 300 Bs
    - 20 clases (2h c/u): 380 Bs

- Clases individuales:
    - Clase individual (1h): 20 Bs
    - Clase individual (2h): 30 Bs

Notas:
* Los precios pueden variar por curso o nivel (ej. preparación para exámenes, programación avanzada).
* Ofrecemos descuentos por inscripción de grupos o hermanos; consúltanos para paquetes personalizados.

## Horarios y promociones
- Sábados - turno mañana: desde las 9:00 AM.
- Promoción 2x1 válida en sábados por la mañana (consulta condiciones y fechas específicas).

Ejemplo promoción aplicada:
* Si reservas 2 clases individuales de 1h para sábado por la mañana, puede aplicarse la promoción 2x1 (revisa disponibilidad).

## Roles y dashboards (3 roles)
Descripción de los tres roles que soporta la plataforma y sus capacidades principales:

1. Admin (Administrador) — Dashboard de gestión
     - Gestionar usuarios (crear, editar, suspender).
     - Gestionar cursos: crear/editar/eliminar cursos, asignar profesores y cupos.
     - Registrar y validar asistencia.
     - Gestionar promociones, códigos de descuento y paquetes.
     - Ver reportes: ingresos, asistencia, progreso por curso.
     - Configurar horarios y calendarios globales.

2. Alumno — Dashboard personal
     - Ver y administrar sus cursos inscritos.
     - Consultar calendario y horarios de clases.
     - Registrar asistencia y ver su historial de asistencia.
     - Acceder a materiales del curso y calificaciones/progreso.
     - Comprar paquetes o pedir renovación.

3. Padre / Tutor — Dashboard para padres
     - Gestionar la cuenta y perfiles de sus hijos.
     - Ver la asistencia y progreso de cada hijo.
     - Inscribir a un hijo en cursos y gestionar pagos para ellos.
     - Recibir notificaciones sobre promociones, eventos y horarios.

## Cómo trabajamos (contrato mínimo)
Inputs: inscripción del alumno, selección de paquete (nº de clases y duración), pago o reserva.
Outputs: acceso al curso, calendario con clases agendadas, reporte de asistencia.
Modos de error: cupos completos, pagos rechazados, conflictos de horario; se notificará al usuario y se ofrecerán alternativas.

Casos borde comunes:
- Inscripción sin pago completado.
- Cambio de horario por indisponibilidad del profesor.
- Solicitud de reembolso por fuerza mayor.

## Instrucciones de Instalación
Para ejecutar este proyecto localmente, sigue los siguientes pasos:

1.  **Clonar el repositorio:**
        git clone <url-del-repositorio>

2.  **Configurar el Backend:**
        * Navega a la carpeta del backend.
        * Instala las dependencias: npm install
        * Crea un archivo `.env` con la variable de entorno para tu base de datos: `DATABASE_URL="tu_url_de_conexion_a_bd"`
        * Inicia el servidor: `npm start` (o `node server.js`)

3.  **Configurar el Frontend:**
        * Navega a la carpeta del frontend.
        * Instala las dependencias: npm install
        * Inicia el servidor de desarrollo: npm run dev

## Despliegue
Recomendaciones de despliegue:
* **Frontend:** Vercel (hosting estático/SSR con Astro)
* **Backend:** Render, Heroku o un servicio con soporte para Node.js
* Asegúrate de configurar `DATABASE_URL` y variables de entorno para claves y correo.

## Políticas y contacto
* Pagos: aceptamos transferencias y pagos electrónicos; los detalles se coordinan al momento de la inscripción.
* Cancelaciones: cancelar con al menos 48 horas para reprogramar sin penalidad (ver condiciones específicas para promociones).
* Contacto: Para dudas o más información escribe a: tu_email@ejemplo.com o envía un WhatsApp al número provisto.

## Preguntas frecuentes (rápido)
- ¿Puedo cambiar el paquete después de comprarlo? Sí, depende del estado de las clases consumidas; contacta al admin.
- ¿Hay clases grupales y privadas? Sí, ofrecemos ambos formatos.
- ¿Los padres pueden ver el progreso? Sí, mediante el dashboard de padre/tutor.

---
Actualizado: información ampliada sobre precios, horarios, promociones y roles.
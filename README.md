# SwapCloset — Frontend Angular

Aplicación web móvil de moda circular para el intercambio y préstamo de prendas entre usuarios desarrollada con **Angular** y conectada a la API REST en **Spring Boot**.

## Funcionalidades principales
- **Autenticación y registro (`/login`):** Inicio de sesión con JWT, registro de usuarios y selección de estilos favoritos.
- **Explorar catálogo (`/explorar`):** Búsqueda y filtrado dinámico de prendas disponibles por estilo, talla y categoría.
- **Detalle y propuesta de trueque (`/prenda/:id`):** Consulta de prenda y envío de solicitudes de intercambio o préstamo.
- **Publicar prenda (`/publicar`):** Formulario de alta de nuevas prendas en el armario personal.
- **Gestión de trueques y chat (`/solicitudes`):** Aceptación/rechazo de solicitudes recibidas, seguimiento de enviadas, chat integrado y sistema de valoraciones.
- **Perfil y armario (`/perfil`) y Notificaciones (`/notificaciones`):** Consulta de perfil, reputación, gestión de prendas propias y avisos en tiempo real.

## Ejecución local y pruebas
```bash
npm install
ng serve -o   # Arranca en http://localhost:4200
ng test       # Ejecuta la batería de tests unitarios
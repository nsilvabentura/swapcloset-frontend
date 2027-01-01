# SwapCloset - Frontend

Frontend en Angular del proyecto SwapCloset, una app para intercambiar y prestar ropa.
El backend está en: https://github.com/nsilvabentura/SwapCloset

Nicolás Silva Bentura - 2º DAM

## Pantallas

- Login y registro (con tallas, estilos y mínimo 16 años)
- Explorar: catálogo con filtros por categoría, modalidad y ciudad
- Detalle de prenda: pedirla en intercambio o en préstamo
- Publicar prenda con foto
- Solicitudes: aceptar, rechazar, cancelar, finalizar, chat y valorar
- Notificaciones
- Perfil: ver y editar mis datos, tallas y estilos, y retirar mis prendas

## Arrancar

Antes hay que arrancar el backend (puerto 8080).

```
npm install
ng serve -o
```

Se abre en http://localhost:4200. Usuario de prueba: mariana / password

## Proxy

Las peticiones van a /api/v1/... y el proxy (proxy.conf.json) las manda a http://localhost:8080.
Está puesto en angular.json con "proxyConfig". No uso pathRewrite porque el backend ya tiene /api/v1 en las rutas.

## Carpetas

- modelos: las interfaces con los mismos campos que el JSON del backend y ErrorApi para los errores
- servicios: un servicio por cada controlador del backend (auth, prenda, usuario, solicitud e interaccion)
- paginas: cada pantalla con su .ts, .html y .css
- guardias: authGuard, si no estás logueado te manda al login
- interceptores: añade el token JWT en cada petición
- validacion: directiva para comprobar la edad mínima en el registro

Los errores del backend vienen como ProblemDetail y en las pantallas enseño el campo detail.

## Tests

```
ng test --watch=false
```

Hay dos tests por servicio, uno que va bien y otro que devuelve error.
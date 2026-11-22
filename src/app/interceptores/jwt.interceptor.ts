import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

// Añade el token JWT a las peticiones y redirige al login si la sesión caduca
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  let peticion = req;

  if (token) {
    peticion = req.clone({
      setHeaders: {
        Authorization: 'Bearer ' + token
      }
    });
  }

  return next(peticion).pipe(
    catchError((error) => {
      // Si el backend responde 401 (token caducado o inválido), limpiamos y vamos al login
      if (error.status === 401 && !req.url.includes('/login')) {
        localStorage.clear();
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

// Protege las rutas privadas: si no hay token, redirige al login
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  if (token) {
    return true;
  }

  return router.createUrlTree(['/login']);
};

// Evita volver al login si ya has iniciado sesión
export const loginGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  if (token) {
    return router.createUrlTree(['/explorar']);
  }

  return true;
};
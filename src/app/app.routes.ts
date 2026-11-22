import { Routes } from '@angular/router';
import { authGuard } from './guardias/auth.guard';
import { LoginComponent } from './paginas/login.component';
import { ExplorarComponent } from './paginas/explorar.component';
import { PrendaDetalleComponent } from './paginas/prenda-detalle.component';
import { PublicarComponent } from './paginas/publicar.component';
import { SolicitudesComponent } from './paginas/solicitudes.component';
import { NotificacionesComponent } from './paginas/notificaciones.component';
import { PerfilComponent } from './paginas/perfil.component';

export const routes: Routes = [
  { path: '', redirectTo: 'explorar', pathMatch: 'full' },
  { path: 'login', component: LoginComponent, title: 'Bienvenida | SwapCloset' },
  { path: 'explorar', component: ExplorarComponent, canActivate: [authGuard], title: 'Explorar | SwapCloset' },
  { path: 'prenda/:id', component: PrendaDetalleComponent, canActivate: [authGuard], title: 'Detalle de prenda | SwapCloset' },
  { path: 'publicar', component: PublicarComponent, canActivate: [authGuard], title: 'Publicar prenda | SwapCloset' },
  { path: 'solicitudes', component: SolicitudesComponent, canActivate: [authGuard], title: 'Mis trueques | SwapCloset' },
  { path: 'notificaciones', component: NotificacionesComponent, canActivate: [authGuard], title: 'Notificaciones | SwapCloset' },
  { path: 'perfil', component: PerfilComponent, canActivate: [authGuard], title: 'Mi perfil | SwapCloset' },
  { path: '**', redirectTo: 'explorar' }
];
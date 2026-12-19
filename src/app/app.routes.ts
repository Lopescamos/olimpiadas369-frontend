import { Routes } from '@angular/router';
import { environment } from '../environments/environment';
import { authGuard, invitadoGuard } from './iam/presentation/guards/auth.guard';
import { adminGuard } from './iam/presentation/guards/admin.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    canActivate: [invitadoGuard],
    loadComponent: () =>
      import('./iam/presentation/views/login-view/login-view.component').then(
        (m) => m.LoginViewComponent,
      ),
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./shared/presentation/layouts/app-shell-layout/app-shell-layout.component').then(
        (m) => m.AppShellLayoutComponent,
      ),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./registro/presentation/views/dashboard-view/dashboard-view.component').then(
            (m) => m.DashboardViewComponent,
          ),
      },
      {
        path: 'sedes',
        loadComponent: () =>
          import('./registro/presentation/views/sedes-view/sedes-view.component').then(
            (m) => m.SedesViewComponent,
          ),
      },
      {
        path: 'bloques',
        loadComponent: () =>
          import('./registro/presentation/views/bloques-view/bloques-view.component').then(
            (m) => m.BloquesViewComponent,
          ),
      },
      {
        path: 'bloques/:bloqueId/revision',
        loadComponent: () =>
          import(
            './registro/presentation/views/revision-registro-view/revision-registro-view.component'
          ).then((m) => m.RevisionRegistroViewComponent),
      },
      {
        path: 'bloques/:bloqueId/ranking',
        loadComponent: () =>
          import('./registro/presentation/views/ranking-view/ranking-view.component').then(
            (m) => m.RankingViewComponent,
          ),
      },
      {
        path: 'claves',
        loadComponent: () =>
          import(
            './registro/presentation/views/clave-respuestas-view/clave-respuestas-view.component'
          ).then((m) => m.ClaveRespuestasViewComponent),
      },
      {
        path: 'lotes/subir',
        canMatch: [() => environment.subidaDeFotos],
        loadComponent: () =>
          import('./imagenes/presentation/views/upload-lote-view/upload-lote-view.component').then(
            (m) => m.UploadLoteViewComponent,
          ),
      },
      {
        path: 'exportacion',
        loadComponent: () =>
          import(
            './exportacion/presentation/views/exportacion-view/exportacion-view.component'
          ).then((m) => m.ExportacionViewComponent),
      },
      {
        path: 'usuarios',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./iam/presentation/views/usuarios-list-view/usuarios-list-view.component').then(
            (m) => m.UsuariosListViewComponent,
          ),
      },
      {
        path: 'usuarios/invitar',
        canActivate: [adminGuard],
        loadComponent: () =>
          import(
            './iam/presentation/views/invitar-usuario-view/invitar-usuario-view.component'
          ).then((m) => m.InvitarUsuarioViewComponent),
      },
      {
        path: 'observacion',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./registro/presentation/views/observacion-view/observacion-view.component').then(
            (m) => m.ObservacionViewComponent,
          ),
      },
      {
        path: 'auditoria',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./audit/presentation/views/auditoria-view/auditoria-view.component').then(
            (m) => m.AuditoriaViewComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];

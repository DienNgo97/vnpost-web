import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'map' },
  { path: 'login', loadChildren: () => import('./pages/login/login.module').then((m) => m.LoginModule) },
  { path: 'map', loadChildren: () => import('./pages/map/map.module').then((m) => m.MapModule) },
  {
    path: 'moderation',
    loadChildren: () => import('./pages/moderation/moderation.module').then((m) => m.ModerationModule),
  },
  { path: 'appeal', loadChildren: () => import('./pages/appeal/appeal.module').then((m) => m.AppealModule) },
  { path: 'admin', loadChildren: () => import('./pages/admin/admin.module').then((m) => m.AdminModule) },
  { path: '**', redirectTo: 'map' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}

import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { AdminPageComponent } from './admin-page.component';

@NgModule({
  declarations: [AdminPageComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: AdminPageComponent }])],
})
export class AdminModule {}

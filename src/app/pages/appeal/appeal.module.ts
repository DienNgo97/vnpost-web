import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { AppealPageComponent } from './appeal-page.component';

@NgModule({
  declarations: [AppealPageComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: AppealPageComponent }])],
})
export class AppealModule {}

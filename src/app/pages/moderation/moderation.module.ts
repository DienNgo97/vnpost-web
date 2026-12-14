import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { ModerationPageComponent } from './moderation-page.component';

@NgModule({
  declarations: [ModerationPageComponent],
  imports: [SharedModule, RouterModule.forChild([{ path: '', component: ModerationPageComponent }])],
})
export class ModerationModule {}

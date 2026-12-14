import { NgModule } from '@angular/core';

import { SharedModule } from '../../shared/shared.module';
import { MapRoutingModule } from './map-routing.module';
import { MapPageComponent } from './map-page.component';

@NgModule({
  declarations: [MapPageComponent],
  imports: [SharedModule, MapRoutingModule],
})
export class MapModule {}

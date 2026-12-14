import { NgModule } from '@angular/core';

import { SharedModule } from '../../shared/shared.module';
import { MapRoutingModule } from './map-routing.module';
import { MapPageComponent } from './map-page.component';
import { PlaceDetailComponent } from './components/place-detail.component';
import { PlaceFormComponent } from './components/place-form.component';
import { ReviewFormComponent } from './components/review-form.component';

@NgModule({
  declarations: [MapPageComponent, PlaceDetailComponent, PlaceFormComponent, ReviewFormComponent],
  imports: [SharedModule, MapRoutingModule],
})
export class MapModule {}

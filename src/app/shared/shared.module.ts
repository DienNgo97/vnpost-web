import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { PageHeaderComponent } from './components/page-header/page-header.component';
import { MediaPickerComponent } from './components/media-picker/media-picker.component';

/** Reusable presentational pieces. Built in-house: no external UI library. */
@NgModule({
  declarations: [PageHeaderComponent, MediaPickerComponent],
  imports: [CommonModule, FormsModule],
  exports: [CommonModule, FormsModule, PageHeaderComponent, MediaPickerComponent],
})
export class SharedModule {}

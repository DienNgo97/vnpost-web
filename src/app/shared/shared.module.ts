import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { PageHeaderComponent } from './components/page-header/page-header.component';

/** Reusable presentational pieces. Built in-house: no external UI library. */
@NgModule({
  declarations: [PageHeaderComponent],
  imports: [CommonModule, FormsModule],
  exports: [CommonModule, FormsModule, PageHeaderComponent],
})
export class SharedModule {}

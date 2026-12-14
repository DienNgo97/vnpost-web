import { Component, EventEmitter, Input, Output } from '@angular/core';

import { MapApiService } from '../../../api/map-api.service';

@Component({
  selector: 'app-review-form',
  template: `
    <form (ngSubmit)="submit()">
      <h2>Đánh giá {{ placeName }}</h2>
      <fieldset class="stars">
        <legend>Số sao</legend>
        <button type="button" *ngFor="let n of [1, 2, 3, 4, 5]" [class.on]="n <= rating" (click)="rating = n" [attr.aria-label]="n + ' sao'">★</button>
      </fieldset>
      <label>
        Nhận xét
        <textarea name="text" rows="4" maxlength="2000" [(ngModel)]="text"></textarea>
      </label>
      <app-media-picker (mediaIds)="mediaIds = $event"></app-media-picker>
      <p class="error" *ngIf="error">{{ error }}</p>
      <div class="actions">
        <button class="primary" type="submit" [disabled]="busy || rating === 0">Gửi đánh giá</button>
        <button type="button" (click)="cancelled.emit()">Huỷ</button>
      </div>
    </form>
  `,
  styles: [
    `
      form { display: flex; flex-direction: column; gap: 12px; }
      h2 { font-size: 17px; margin: 0; }
      .stars { border: 0; padding: 0; margin: 0; display: flex; gap: 4px; }
      .stars legend { margin-bottom: 4px; }
      .stars button { font-size: 24px; background: none; border: 0; color: var(--border); cursor: pointer; padding: 0; }
      .stars button.on { color: #e0a100; }
      .actions { display: flex; gap: 8px; }
      .error { color: var(--danger); margin: 0; }
    `,
  ],
})
export class ReviewFormComponent {
  @Input({ required: true }) placeId!: string;
  @Input() placeName = '';
  @Output() readonly submitted = new EventEmitter<void>();
  @Output() readonly cancelled = new EventEmitter<void>();

  rating = 0;
  text = '';
  mediaIds: number[] = [];
  busy = false;
  error = '';

  constructor(private readonly api: MapApiService) {}

  submit(): void {
    this.busy = true;
    this.error = '';
    this.api.createReview(this.placeId, { rating: this.rating, text: this.text.trim() || undefined, mediaIds: this.mediaIds }).subscribe({
      next: () => this.submitted.emit(),
      error: () => {
        this.error = 'Không gửi được đánh giá.';
        this.busy = false;
      },
    });
  }
}

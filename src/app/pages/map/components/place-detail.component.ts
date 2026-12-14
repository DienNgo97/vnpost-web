import { Component, EventEmitter, Input, Output } from '@angular/core';

import { MapApiService } from '../../../api/map-api.service';
import { DAY_LABELS, PLACE_STATUS_LABELS, PlaceDetail, Province, Review } from '../../../api/models';

@Component({
  selector: 'app-place-detail',
  template: `
    <article class="detail">
      <button type="button" class="link back" (click)="closed.emit()">← Quay lại</button>
      <h2>{{ place.name }}</h2>
      <p class="muted">{{ categories[place.category] || place.category }} · {{ place.id }}</p>
      <p class="status" [class.closed]="place.status !== 'OPEN'">{{ statusLabels[place.status] }}</p>
      <p class="rating" *ngIf="place.ratingCount > 0">★ {{ place.ratingAverage }} ({{ place.ratingCount }} đánh giá)</p>

      <dl>
        <dt>Địa chỉ</dt>
        <dd>{{ address }}</dd>
        <ng-container *ngIf="place.phone"><dt>Điện thoại</dt><dd><a [href]="'tel:' + place.phone">{{ place.phone }}</a></dd></ng-container>
        <ng-container *ngIf="place.website"><dt>Website</dt><dd><a [href]="place.website" target="_blank" rel="noopener">{{ place.website }}</a></dd></ng-container>
        <dt>Toạ độ</dt>
        <dd>{{ place.lat | number: '1.5-5' }}, {{ place.lng | number: '1.5-5' }}</dd>
        <ng-container *ngIf="place.openingHours.length">
          <dt>Giờ mở cửa</dt>
          <dd><div *ngFor="let s of place.openingHours">{{ days[s.day] }}: {{ s.open }} – {{ s.close }}</div></dd>
        </ng-container>
      </dl>

      <div class="photos" *ngIf="place.mediaIds.length">
        <img *ngFor="let id of place.mediaIds" [src]="api.mediaUrl(id)" alt="Ảnh địa điểm" loading="lazy" />
      </div>

      <div class="actions">
        <button type="button" class="primary" (click)="review.emit()">Viết đánh giá</button>
        <button type="button" (click)="suggest.emit()">Đề xuất chỉnh sửa</button>
      </div>

      <h3>Đánh giá</h3>
      <p class="muted" *ngIf="reviews.length === 0">Chưa có đánh giá nào được duyệt.</p>
      <div class="review" *ngFor="let r of reviews">
        <strong>{{ r.author }}</strong> <span class="stars">{{ stars(r.rating) }}</span>
        <p *ngIf="r.text">{{ r.text }}</p>
        <div class="photos" *ngIf="r.mediaIds.length">
          <img *ngFor="let id of r.mediaIds" [src]="api.mediaUrl(id)" alt="Ảnh đánh giá" loading="lazy" />
        </div>
      </div>
    </article>
  `,
  styles: [
    `
      h2 { margin: 8px 0 2px; font-size: 18px; }
      h3 { margin: 20px 0 8px; font-size: 15px; }
      .muted { color: var(--text-secondary); margin: 0; }
      .status { margin: 6px 0; color: var(--ok); font-weight: 600; }
      .status.closed { color: var(--danger); }
      .rating { margin: 0 0 8px; }
      dl { display: grid; grid-template-columns: 90px 1fr; gap: 6px 8px; margin: 12px 0; }
      dt { color: var(--text-secondary); }
      dd { margin: 0; word-break: break-word; }
      .actions { display: flex; gap: 8px; }
      .photos { display: flex; gap: 6px; flex-wrap: wrap; margin: 8px 0; }
      .photos img { width: 88px; height: 88px; object-fit: cover; border-radius: 6px; }
      .review { border-top: 1px solid var(--border); padding: 8px 0; }
      .review p { margin: 4px 0 0; }
      .stars { color: #e0a100; }
    `,
  ],
})
export class PlaceDetailComponent {
  @Input({ required: true }) place!: PlaceDetail;
  @Input() reviews: Review[] = [];
  @Input() categories: Record<string, string> = {};
  @Input() provinces: Province[] = [];
  @Output() readonly closed = new EventEmitter<void>();
  @Output() readonly review = new EventEmitter<void>();
  @Output() readonly suggest = new EventEmitter<void>();

  readonly statusLabels = PLACE_STATUS_LABELS;
  readonly days = DAY_LABELS;

  constructor(readonly api: MapApiService) {}

  get address(): string {
    const province = this.provinces.find((p) => p.code === this.place.provinceCode)?.name ?? this.place.provinceCode;
    return [this.place.houseNumber, this.place.street, this.place.wardName, province, this.place.country]
      .filter((x) => !!x)
      .join(', ');
  }

  stars(n: number): string {
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }
}

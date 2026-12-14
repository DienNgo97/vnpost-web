import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { DAY_LABELS, NewPlace, OpeningSlot, PLACE_STATUS_LABELS, PlaceDetail, PlaceStatus, Province } from '../../../api/models';

export interface PlaceFormResult {
  values: NewPlace;
  mediaIds: number[];
}

/**
 * One form for both "add a place" (no initial value) and "suggest an edit" (initial = current place).
 * Position comes from the map: the parent passes lat/lng after the user clicks the map.
 */
@Component({
  selector: 'app-place-form',
  templateUrl: './place-form.component.html',
  styleUrls: ['./place-form.component.scss'],
})
export class PlaceFormComponent implements OnInit {
  @Input() initial: PlaceDetail | null = null;
  @Input() lat: number | null = null;
  @Input() lng: number | null = null;
  @Input() categories: Record<string, string> = {};
  @Input() provinces: Province[] = [];
  @Input() busy = false;
  @Input() error = '';
  @Output() readonly submitted = new EventEmitter<PlaceFormResult>();
  @Output() readonly cancelled = new EventEmitter<void>();

  readonly days = DAY_LABELS;
  readonly statuses = Object.entries(PLACE_STATUS_LABELS) as [PlaceStatus, string][];

  name = '';
  category = '';
  phone = '';
  website = '';
  houseNumber = '';
  street = '';
  wardName = '';
  provinceCode = '';
  status: PlaceStatus = 'OPEN';
  hours: OpeningSlot[] = [];
  mediaIds: number[] = [];

  get isEdit(): boolean {
    return this.initial !== null;
  }

  get categoryCodes(): string[] {
    return Object.keys(this.categories);
  }

  ngOnInit(): void {
    const p = this.initial;
    if (p) {
      this.name = p.name;
      this.category = p.category;
      this.phone = p.phone ?? '';
      this.website = p.website ?? '';
      this.houseNumber = p.houseNumber ?? '';
      this.street = p.street ?? '';
      this.wardName = p.wardName ?? '';
      this.provinceCode = p.provinceCode;
      this.status = p.status;
      this.hours = p.openingHours.map((s) => ({ ...s }));
    }
  }

  addHours(): void {
    const used = new Set(this.hours.map((h) => h.day));
    const day = [1, 2, 3, 4, 5, 6, 7].find((d) => !used.has(d)) ?? 1;
    this.hours = [...this.hours, { day, open: '08:00', close: '17:00' }];
  }

  removeHours(i: number): void {
    this.hours = this.hours.filter((_, idx) => idx !== i);
  }

  submit(): void {
    const lat = this.lat ?? this.initial?.lat;
    const lng = this.lng ?? this.initial?.lng;
    if (lat == null || lng == null) {
      return;
    }
    this.submitted.emit({
      values: {
        name: this.name.trim(),
        category: this.category,
        phone: this.phone.trim() || null,
        website: this.website.trim() || null,
        lat: round6(lat),
        lng: round6(lng),
        houseNumber: this.houseNumber.trim() || null,
        street: this.street.trim() || null,
        wardName: this.wardName.trim() || null,
        provinceCode: this.provinceCode,
        openingHours: this.hours,
        status: this.status,
      },
      mediaIds: this.mediaIds,
    });
  }
}

function round6(v: number): number {
  return Math.round(v * 1e6) / 1e6;
}

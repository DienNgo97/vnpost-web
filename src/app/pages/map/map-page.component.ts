import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription, debounceTime, distinctUntilChanged, forkJoin, of, switchMap, takeUntil } from 'rxjs';
import * as L from 'leaflet';

import { BoundingBox, MapApiService } from '../../api/map-api.service';
import { NewPlace, PlaceChanges, PlaceDetail, PlaceMarker, Province, Review } from '../../api/models';
import { AuthService } from '../../core/auth/auth.service';
import { PlaceFormResult } from './components/place-form.component';

export type PanelMode = 'browse' | 'detail' | 'review' | 'suggest' | 'add';

const VIETNAM_CENTER: L.LatLngTuple = [16.0, 106.0];
const MARKER_LIMIT = 1000;

/** System 1: the Vietnam map. Guests browse; signed-in users review, suggest edits and add places. */
@Component({
  selector: 'app-map-page',
  templateUrl: './map-page.component.html',
  styleUrls: ['./map-page.component.scss'],
})
export class MapPageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('mapEl', { static: true }) mapEl!: ElementRef<HTMLDivElement>;

  mode: PanelMode = 'browse';
  results: PlaceMarker[] = [];
  searching = false;
  selected: PlaceDetail | null = null;
  reviews: Review[] = [];
  categories: Record<string, string> = {};
  provinces: Province[] = [];
  pickedLat: number | null = null;
  pickedLng: number | null = null;
  busy = false;
  formError = '';
  notice = '';
  visibleCount = 0;

  private map?: L.Map;
  private markers = L.layerGroup();
  private pick?: L.Marker;
  private readonly query$ = new Subject<string>();
  private readonly bounds$ = new Subject<BoundingBox>();
  private readonly destroy$ = new Subject<void>();
  private detailSub?: Subscription;

  constructor(
    readonly api: MapApiService,
    readonly auth: AuthService,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly zone: NgZone,
  ) {}

  ngOnInit(): void {
    forkJoin([this.api.categories(), this.api.provinces()])
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ([c, p]) => {
          this.categories = c;
          this.provinces = p;
        },
        error: () => (this.notice = 'Không tải được danh mục từ máy chủ.'),
      });

    this.query$
      .pipe(
        debounceTime(250),
        distinctUntilChanged(),
        switchMap((q) => {
          this.searching = !!q;
          return q ? this.api.search(q, 20) : of([]);
        }),
        takeUntil(this.destroy$),
      )
      .subscribe((r) => (this.results = r));

    this.bounds$
      .pipe(
        debounceTime(200),
        switchMap((b) => this.api.places(b, MARKER_LIMIT)),
        takeUntil(this.destroy$),
      )
      .subscribe({ next: (places) => this.drawMarkers(places), error: () => (this.notice = 'Không tải được địa điểm.') });
  }

  ngAfterViewInit(): void {
    // Leaflet's own listeners don't need change detection; re-enter the zone only when state changes.
    this.zone.runOutsideAngular(() => {
      const map = L.map(this.mapEl.nativeElement, { center: VIETNAM_CENTER, zoom: 6, minZoom: 5, maxZoom: 19 });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      this.markers.addTo(map);
      map.on('moveend', () => this.zone.run(() => this.loadVisible()));
      map.on('click', (e: L.LeafletMouseEvent) => this.zone.run(() => this.onMapClick(e.latlng)));
      this.map = map;
    });
    this.loadVisible();

    const id = this.route.snapshot.queryParamMap.get('place');
    if (id) {
      this.open(id);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.detailSub?.unsubscribe();
    this.map?.remove();
  }

  onSearch(value: string): void {
    this.query$.next(value.trim());
  }

  open(id: string): void {
    this.detailSub?.unsubscribe();
    this.notice = '';
    this.detailSub = forkJoin([this.api.place(id), this.api.reviews(id)]).subscribe({
      next: ([place, reviews]) => {
        this.selected = place;
        this.reviews = reviews;
        this.setMode('detail');
        this.map?.setView([place.lat, place.lng], Math.max(this.map.getZoom(), 15));
        this.router.navigate([], { queryParams: { place: id }, replaceUrl: true });
      },
      error: () => (this.notice = 'Không tìm thấy địa điểm.'),
    });
  }

  backToList(): void {
    this.selected = null;
    this.setMode('browse');
    this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  startReview(): void {
    if (this.requireLogin()) {
      this.setMode('review');
    }
  }

  startSuggest(): void {
    if (this.requireLogin()) {
      this.setMode('suggest');
    }
  }

  startAdd(): void {
    if (this.requireLogin()) {
      this.selected = null;
      this.setMode('add');
    }
  }

  cancelForm(): void {
    this.setMode(this.selected ? 'detail' : 'browse');
  }

  onReviewSent(): void {
    this.notice = 'Cảm ơn bạn! Đánh giá sẽ hiển thị sau khi được kiểm duyệt.';
    this.setMode('detail');
  }

  submitPlace(result: PlaceFormResult): void {
    this.busy = true;
    this.formError = '';
    const body: NewPlace = { ...result.values, mediaIds: result.mediaIds };
    this.api.createPlace(body).subscribe({
      next: (r) => {
        this.busy = false;
        this.notice = `Đã gửi địa điểm (mã ${r.id}). Địa điểm sẽ hiện trên bản đồ sau khi được kiểm duyệt.`;
        this.setMode('browse');
      },
      error: () => {
        this.busy = false;
        this.formError = 'Không gửi được địa điểm. Vui lòng kiểm tra lại thông tin.';
      },
    });
  }

  submitSuggestion(result: PlaceFormResult): void {
    const place = this.selected;
    if (!place) {
      return;
    }
    const changes = diffChanges(place, result.values);
    if (Object.keys(changes).length === 0 && result.mediaIds.length === 0) {
      this.formError = 'Bạn chưa thay đổi thông tin nào.';
      return;
    }
    this.busy = true;
    this.formError = '';
    this.api.createSuggestion(place.id, changes, result.mediaIds).subscribe({
      next: () => {
        this.busy = false;
        this.notice = 'Đã gửi đề xuất chỉnh sửa. Cảm ơn bạn!';
        this.setMode('detail');
      },
      error: () => {
        this.busy = false;
        this.formError = 'Không gửi được đề xuất.';
      },
    });
  }

  categoryLabel(code: string): string {
    return this.categories[code] ?? code;
  }

  trackById(_: number, p: PlaceMarker): string {
    return p.id;
  }

  private setMode(mode: PanelMode): void {
    this.mode = mode;
    this.formError = '';
    if (mode === 'add' || mode === 'suggest') {
      this.pickedLat = null;
      this.pickedLng = null;
    }
    if (mode !== 'add' && mode !== 'suggest') {
      this.clearPick();
    }
    if (mode === 'review' || mode === 'add' || mode === 'suggest') {
      this.notice = '';
    }
  }

  private requireLogin(): boolean {
    if (this.auth.isSignedIn) {
      return true;
    }
    this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
    return false;
  }

  private onMapClick(latlng: L.LatLng): void {
    if (this.mode !== 'add' && this.mode !== 'suggest') {
      return;
    }
    this.pickedLat = latlng.lat;
    this.pickedLng = latlng.lng;
    if (!this.pick) {
      this.pick = L.marker(latlng, { icon: pickIcon(), keyboard: false });
      this.map && this.pick.addTo(this.map);
    } else {
      this.pick.setLatLng(latlng);
    }
  }

  private clearPick(): void {
    this.pick?.remove();
    this.pick = undefined;
  }

  private loadVisible(): void {
    if (!this.map) {
      return;
    }
    const b = this.map.getBounds();
    this.bounds$.next({ minLat: b.getSouth(), minLng: b.getWest(), maxLat: b.getNorth(), maxLng: b.getEast() });
  }

  private drawMarkers(places: PlaceMarker[]): void {
    this.visibleCount = places.length;
    this.zone.runOutsideAngular(() => {
      this.markers.clearLayers();
      for (const p of places) {
        const m = L.circleMarker([p.lat, p.lng], {
          radius: 6,
          weight: 1,
          color: '#ffffff',
          fillColor: p.status === 'OPEN' ? '#0b5cad' : '#9aa3b2',
          fillOpacity: 0.9,
        });
        m.bindTooltip(p.name);
        m.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          this.zone.run(() => this.open(p.id));
        });
        m.addTo(this.markers);
      }
    });
  }
}

/** Returns only the fields that differ from the current place, so reviewers see a small diff. */
export function diffChanges(place: PlaceDetail, values: NewPlace): PlaceChanges {
  const changes: PlaceChanges = {};
  const simple: (keyof PlaceChanges & keyof PlaceDetail)[] = [
    'name',
    'category',
    'phone',
    'website',
    'houseNumber',
    'street',
    'wardName',
    'provinceCode',
    'status',
  ];
  for (const key of simple) {
    const before = place[key] ?? null;
    const after = values[key] ?? null;
    if (before !== after) {
      (changes as Record<string, unknown>)[key] = after;
    }
  }
  if (Math.abs(place.lat - values.lat) > 1e-6 || Math.abs(place.lng - values.lng) > 1e-6) {
    changes.lat = values.lat;
    changes.lng = values.lng;
  }
  if (JSON.stringify(place.openingHours) !== JSON.stringify(values.openingHours ?? [])) {
    changes.openingHours = values.openingHours ?? [];
  }
  return changes;
}

function pickIcon(): L.DivIcon {
  return L.divIcon({ className: 'pick-marker', iconSize: [18, 18], iconAnchor: [9, 9] });
}

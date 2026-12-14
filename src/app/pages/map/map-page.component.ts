import { Component, OnInit } from '@angular/core';
import { Observable, Subject, debounceTime, distinctUntilChanged, switchMap, of, startWith } from 'rxjs';

import { MapApiService } from '../../api/map-api.service';
import { PlaceMarker } from '../../api/models';

/**
 * System 1 entry page. Lists places and searches by name; the interactive map view is added
 * once the map library choice is confirmed.
 */
@Component({
  selector: 'app-map-page',
  templateUrl: './map-page.component.html',
  styleUrls: ['./map-page.component.scss'],
})
export class MapPageComponent implements OnInit {
  readonly query$ = new Subject<string>();
  results$!: Observable<PlaceMarker[]>;

  constructor(private readonly api: MapApiService) {}

  ngOnInit(): void {
    this.results$ = this.query$.pipe(
      startWith(''),
      debounceTime(250),
      distinctUntilChanged(),
      switchMap((q) => (q.trim() ? this.api.search(q.trim(), 50) : this.api.places(undefined, 50))),
    );
  }

  onSearch(value: string): void {
    this.query$.next(value);
  }

  trackById(_: number, p: PlaceMarker): string {
    return p.id;
  }
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { PlaceDetail, PlaceMarker, Province } from './models';

export interface BoundingBox {
  minLat: number;
  minLng: number;
  maxLat: number;
  maxLng: number;
}

/** Client for map-service (system 1). */
@Injectable({ providedIn: 'root' })
export class MapApiService {
  private readonly base = `${environment.api.map}/api`;

  constructor(private readonly http: HttpClient) {}

  places(box?: BoundingBox, limit = 1000): Observable<PlaceMarker[]> {
    let params = new HttpParams().set('limit', limit);
    if (box) {
      params = params
        .set('minLat', box.minLat)
        .set('minLng', box.minLng)
        .set('maxLat', box.maxLat)
        .set('maxLng', box.maxLng);
    }
    return this.http.get<PlaceMarker[]>(`${this.base}/places`, { params });
  }

  place(id: string): Observable<PlaceDetail> {
    return this.http.get<PlaceDetail>(`${this.base}/places/${encodeURIComponent(id)}`);
  }

  search(q: string, limit = 20): Observable<PlaceMarker[]> {
    return this.http.get<PlaceMarker[]>(`${this.base}/search`, { params: { q, limit } });
  }

  provinces(): Observable<Province[]> {
    return this.http.get<Province[]>(`${this.base}/provinces`);
  }
}

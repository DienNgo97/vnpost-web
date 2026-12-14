import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  NewPlace,
  PlaceChanges,
  PlaceDetail,
  PlaceMarker,
  Province,
  Review,
  Submitted,
  UploadTicket,
} from './models';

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
  private provinces$?: Observable<Province[]>;
  private categories$?: Observable<Record<string, string>>;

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
    this.provinces$ ??= this.http.get<Province[]>(`${this.base}/provinces`).pipe(shareReplay(1));
    return this.provinces$;
  }

  categories(): Observable<Record<string, string>> {
    this.categories$ ??= this.http.get<Record<string, string>>(`${this.base}/categories`).pipe(shareReplay(1));
    return this.categories$;
  }

  reviews(placeId: string): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.base}/places/${encodeURIComponent(placeId)}/reviews`);
  }

  createPlace(body: NewPlace): Observable<Submitted> {
    return this.http.post<Submitted>(`${this.base}/places`, body);
  }

  createReview(placeId: string, body: { rating: number; text?: string; mediaIds?: number[] }): Observable<Submitted> {
    return this.http.post<Submitted>(`${this.base}/places/${encodeURIComponent(placeId)}/reviews`, body);
  }

  createSuggestion(placeId: string, changes: PlaceChanges, mediaIds: number[] = []): Observable<Submitted> {
    return this.http.post<Submitted>(`${this.base}/places/${encodeURIComponent(placeId)}/suggestions`, {
      changes,
      mediaIds,
    });
  }

  createUpload(contentType: string, sizeBytes: number): Observable<UploadTicket> {
    return this.http.post<UploadTicket>(`${this.base}/media/uploads`, { contentType, sizeBytes });
  }

  /** PUTs the file straight to MinIO with the presigned URL. */
  uploadFile(ticket: UploadTicket, file: File): Observable<unknown> {
    return this.http.put(ticket.uploadUrl, file, { headers: { 'Content-Type': ticket.contentType } });
  }

  mediaUrl(mediaId: number): string {
    return `${this.base}/media/${mediaId}`;
  }
}

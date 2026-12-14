import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { MapApiService } from './map-api.service';
import { environment } from '../../environments/environment';

describe('MapApiService', () => {
  let api: MapApiService;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    api = TestBed.inject(MapApiService);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  it('sends the bounding box as query parameters', () => {
    api.places({ minLat: 20.9, minLng: 105.7, maxLat: 21.2, maxLng: 106 }, 50).subscribe();
    const req = backend.expectOne((r) => r.url === `${environment.api.map}/api/places`);
    expect(req.request.params.get('minLat')).toBe('20.9');
    expect(req.request.params.get('limit')).toBe('50');
    req.flush([]);
  });

  it('encodes the place id', () => {
    api.place('VNP-000001').subscribe();
    const req = backend.expectOne(`${environment.api.map}/api/places/VNP-000001`);
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('posts a suggestion with only the changes and media ids', () => {
    api.createSuggestion('VNP-000002', { name: 'Mới' }, [7]).subscribe();
    const req = backend.expectOne(`${environment.api.map}/api/places/VNP-000002/suggestions`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ changes: { name: 'Mới' }, mediaIds: [7] });
    req.flush({ id: 1, state: 'PENDING' });
  });

  it('caches categories', () => {
    api.categories().subscribe();
    api.categories().subscribe();
    const reqs = backend.match(`${environment.api.map}/api/categories`);
    expect(reqs.length).toBe(1);
    reqs[0].flush({ POST_OFFICE: 'Bưu cục' });
  });
});

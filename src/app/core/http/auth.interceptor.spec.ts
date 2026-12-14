import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { AuthInterceptor } from './auth.interceptor';
import { TokenStorageService } from '../auth/token-storage.service';

describe('AuthInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let tokens: TokenStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    tokens = TestBed.inject(TokenStorageService);
  });

  afterEach(() => {
    tokens.clear();
    backend.verify();
  });

  it('adds the bearer token to /api/ calls', () => {
    tokens.save('abc');
    http.get('http://localhost:8081/api/ping').subscribe();
    const req = backend.expectOne('http://localhost:8081/api/ping');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush({});
  });

  it('leaves other calls untouched', () => {
    tokens.save('abc');
    http.get('/assets/x.json').subscribe();
    const req = backend.expectOne('/assets/x.json');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('sends nothing when signed out', () => {
    http.get('http://localhost:8081/api/places').subscribe();
    const req = backend.expectOne('http://localhost:8081/api/places');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush([]);
  });
});

import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { AuthInterceptor } from './auth.interceptor';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../../environments/environment';

describe('AuthInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let auth: AuthService;
  const api = environment.api.map;

  function signIn(access: string, refresh: string): void {
    auth.verifyEmail('a@example.com', '123456').subscribe();
    backend.expectOne(`${api}/api/auth/email/verify`).flush({
      accessToken: access,
      refreshToken: refresh,
      user: { id: 1, displayName: 'a', email: 'a@example.com', phone: null },
    });
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => {
    backend.verify();
    localStorage.clear();
  });

  it('adds the bearer token to /api/ calls', () => {
    signIn('abc', 'r1');
    http.get(`${api}/api/me`).subscribe();
    const req = backend.expectOne(`${api}/api/me`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush({});
  });

  it('leaves non-API calls untouched', () => {
    signIn('abc', 'r1');
    http.put('http://localhost:9000/vnpost-media/x.jpg', 'file').subscribe();
    const req = backend.expectOne('http://localhost:9000/vnpost-media/x.jpg');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('sends nothing when signed out', () => {
    http.get(`${api}/api/places`).subscribe();
    const req = backend.expectOne(`${api}/api/places`);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush([]);
  });

  it('refreshes once on 401 and retries with the new token', () => {
    signIn('old', 'r1');
    let result: unknown;
    http.get(`${api}/api/me`).subscribe((r) => (result = r));

    backend.expectOne(`${api}/api/me`).flush({}, { status: 401, statusText: 'Unauthorized' });
    const refresh = backend.expectOne(`${api}/api/auth/refresh`);
    expect(refresh.request.body).toEqual({ refreshToken: 'r1' });
    refresh.flush({ accessToken: 'new', refreshToken: 'r2', user: { id: 1, displayName: 'a', email: null, phone: null } });

    const retry = backend.expectOne(`${api}/api/me`);
    expect(retry.request.headers.get('Authorization')).toBe('Bearer new');
    retry.flush({ ok: true });
    expect(result).toEqual({ ok: true });
  });

  it('signs out when the refresh fails', () => {
    signIn('old', 'r1');
    http.get(`${api}/api/me`).subscribe({ error: () => undefined });
    backend.expectOne(`${api}/api/me`).flush({}, { status: 401, statusText: 'Unauthorized' });
    backend.expectOne(`${api}/api/auth/refresh`).flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(auth.isSignedIn).toBeFalse();
  });
});

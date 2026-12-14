import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { TokenResponse, User } from './models';

/** Sign-in endpoints of map-service. */
@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly base = `${environment.api.map}/api`;

  constructor(private readonly http: HttpClient) {}

  requestEmailCode(email: string): Observable<void> {
    return this.http.post<void>(`${this.base}/auth/email/otp`, { email });
  }

  verifyEmail(email: string, code: string): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(`${this.base}/auth/email/verify`, { email, code });
  }

  verifyPhone(idToken: string): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(`${this.base}/auth/phone/verify`, { idToken });
  }

  refresh(refreshToken: string): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(`${this.base}/auth/refresh`, { refreshToken });
  }

  logout(refreshToken: string): Observable<void> {
    return this.http.post<void>(`${this.base}/auth/logout`, { refreshToken });
  }

  me(): Observable<User> {
    return this.http.get<User>(`${this.base}/me`);
  }
}

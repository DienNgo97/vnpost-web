import { Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Observable, catchError, switchMap, throwError } from 'rxjs';

import { AuthService } from '../auth/auth.service';

/**
 * Adds "Authorization: Bearer <jwt>" to calls under /api/ (except sign-in calls).
 * On a 401 it refreshes the token once and retries the call.
 */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private readonly auth: AuthService) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!req.url.includes('/api/') || req.url.includes('/api/auth/')) {
      return next.handle(req);
    }
    const token = this.auth.accessToken;
    if (!token) {
      return next.handle(req);
    }
    return next.handle(withToken(req, token)).pipe(
      catchError((err: unknown) => {
        if (!(err instanceof HttpErrorResponse) || err.status !== 401) {
          return throwError(() => err);
        }
        return this.auth.refresh().pipe(
          switchMap((fresh) => (fresh ? next.handle(withToken(req, fresh)) : throwError(() => err))),
        );
      }),
    );
  }
}

function withToken(req: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}

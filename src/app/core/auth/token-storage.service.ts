import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

const ACCESS_TOKEN_KEY = 'vnpost.accessToken';

/** Keeps the JWT issued by the backend for /api/** calls. */
@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private readonly token$ = new BehaviorSubject<string | null>(sessionStorage.getItem(ACCESS_TOKEN_KEY));

  get token(): string | null {
    return this.token$.value;
  }

  get changes(): Observable<string | null> {
    return this.token$.asObservable();
  }

  save(token: string): void {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
    this.token$.next(token);
  }

  clear(): void {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    this.token$.next(null);
  }
}

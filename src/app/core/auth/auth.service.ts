import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, finalize, map, of, shareReplay, tap } from 'rxjs';

import { AuthApiService } from '../../api/auth-api.service';
import { TokenResponse, User } from '../../api/models';

const STORAGE_KEY = 'vnpost.session';

interface Session {
  accessToken: string;
  refreshToken: string;
  user: User;
}

/** Holds the signed-in map user and their tokens (kept in localStorage so a reload stays signed in). */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly session$ = new BehaviorSubject<Session | null>(AuthService.load());
  private refreshing$: Observable<string | null> | null = null;

  readonly user$: Observable<User | null> = this.session$.pipe(map((s) => s?.user ?? null));

  constructor(private readonly api: AuthApiService) {}

  get accessToken(): string | null {
    return this.session$.value?.accessToken ?? null;
  }

  get isSignedIn(): boolean {
    return this.session$.value !== null;
  }

  requestEmailCode(email: string): Observable<void> {
    return this.api.requestEmailCode(email);
  }

  verifyEmail(email: string, code: string): Observable<User> {
    return this.api.verifyEmail(email, code).pipe(map((t) => this.store(t)));
  }

  verifyPhone(firebaseIdToken: string): Observable<User> {
    return this.api.verifyPhone(firebaseIdToken).pipe(map((t) => this.store(t)));
  }

  /** Swaps the refresh token for a new pair. Concurrent callers share one request. Emits null on failure. */
  refresh(): Observable<string | null> {
    const current = this.session$.value;
    if (!current) {
      return of(null);
    }
    if (!this.refreshing$) {
      this.refreshing$ = this.api.refresh(current.refreshToken).pipe(
        map((t) => this.store(t) && t.accessToken),
        tap({ error: () => this.clear() }),
        finalize(() => (this.refreshing$ = null)),
        shareReplay(1),
      );
    }
    return this.refreshing$;
  }

  logout(): void {
    const current = this.session$.value;
    this.clear();
    if (current) {
      this.api.logout(current.refreshToken).subscribe({ error: () => undefined });
    }
  }

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.session$.next(null);
  }

  private store(t: TokenResponse): User {
    const session: Session = { accessToken: t.accessToken, refreshToken: t.refreshToken, user: t.user };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    this.session$.next(session);
    return t.user;
  }

  private static load(): Session | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      return null;
    }
  }
}

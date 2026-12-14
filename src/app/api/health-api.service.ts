import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';

import { environment } from '../../environments/environment';
import { Ping } from './models';

export type ServiceKey = keyof typeof environment.api;

/** Pings each backend service; used by the shell to show which systems are up. */
@Injectable({ providedIn: 'root' })
export class HealthApiService {
  constructor(private readonly http: HttpClient) {}

  isUp(service: ServiceKey): Observable<boolean> {
    return this.http.get<Ping>(`${environment.api[service]}/api/ping`).pipe(
      map(() => true),
      catchError(() => of(false)),
    );
  }
}

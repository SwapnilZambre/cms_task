import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthCredentials, AuthSession, AuthUser } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly storageKey = 'enterprise-monitoring-session';
  private readonly userSubject = new BehaviorSubject<AuthUser | null>(this.restoreUser());

  readonly user$ = this.userSubject.asObservable();
  readonly isAuthenticated$ = this.user$.pipe(map((user) => Boolean(user)));

  constructor(private readonly http: HttpClient) {}

  login(credentials: AuthCredentials): Observable<AuthUser> {
    return this.http.post<AuthSession>(`${environment.apiBaseUrl}/auth/login`, credentials).pipe(
      tap((session) => this.storeSession(session)),
      map((session) => session.user)
    );
  }

  logout(): void {
    sessionStorage.removeItem(this.storageKey);
    this.userSubject.next(null);
  }

  get token(): string | null {
    const session = this.restoreSession();
    return session?.token ?? null;
  }

  private storeSession(session: AuthSession): void {
    sessionStorage.setItem(this.storageKey, JSON.stringify(session));
    this.userSubject.next(session.user);
  }

  private restoreSession(): AuthSession | null {
    const raw = sessionStorage.getItem(this.storageKey);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as AuthSession;
    } catch {
      sessionStorage.removeItem(this.storageKey);
      return null;
    }
  }

  private restoreUser(): AuthUser | null {
    return this.restoreSession()?.user ?? null;
  }
}


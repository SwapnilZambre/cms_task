import { Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse
} from '@angular/common/http';
import { Observable, delay, of, throwError } from 'rxjs';

import { DashboardFilters } from '../models/dashboard.model';
import { AuthCredentials } from '../models/auth.model';
import { MockApiDataService } from '../services/mock-api-data.service';

@Injectable()
export class MockApiInterceptor implements HttpInterceptor {
  constructor(private readonly mockApi: MockApiDataService) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!req.url.startsWith('/api/')) {
      return next.handle(req);
    }

    if (req.method === 'POST' && req.url.endsWith('/auth/login')) {
      const session = this.mockApi.authenticate(req.body as AuthCredentials);
      if (!session) {
        return throwError(
          () =>
            new HttpErrorResponse({
              status: 401,
              statusText: 'Unauthorized',
              error: { message: 'Invalid email or password.' }
            })
        );
      }

      return of(new HttpResponse({ status: 200, body: session })).pipe(delay(700));
    }

    if (req.method === 'GET' && req.url.endsWith('/dashboard')) {
      const filters: DashboardFilters = {
        query: this.readParam(req, 'query'),
        severity: (this.readParam(req, 'severity') || 'all') as DashboardFilters['severity'],
        period: (this.readParam(req, 'period') || '24h') as DashboardFilters['period']
      };

      return of(new HttpResponse({ status: 200, body: this.mockApi.buildDashboard(filters) })).pipe(delay(650));
    }

    return throwError(
      () =>
        new HttpErrorResponse({
          status: 404,
          statusText: 'Not Found',
          error: { message: `No mock route configured for ${req.method} ${req.url}` }
        })
    );
  }

  private readParam(req: HttpRequest<unknown>, key: string): string {
    return req.params.get(key) ?? '';
  }
}

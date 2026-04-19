import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, Subject, catchError, combineLatest, debounceTime, map, merge, of, shareReplay, startWith, switchMap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { DashboardFilters, DashboardResponse, DashboardVm } from '../models/dashboard.model';
import { RealtimeService } from './realtime.service';

const defaultFilters: DashboardFilters = {
  query: '',
  severity: 'all',
  period: '24h'
};

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly filtersSubject = new BehaviorSubject<DashboardFilters>(defaultFilters);
  private readonly manualRefreshSubject = new Subject<void>();

  readonly filters$ = this.filtersSubject.asObservable();
  readonly vm$: Observable<DashboardVm>;

  constructor(
    private readonly http: HttpClient,
    private readonly realtimeService: RealtimeService
  ) {
    this.vm$ = combineLatest([
      this.filters$.pipe(debounceTime(200)),
      merge(this.realtimeService.tick$, this.manualRefreshSubject.pipe(map(() => Date.now()))).pipe(
        startWith(Date.now())
      )
    ]).pipe(
      switchMap(([filters]) =>
        this.http.get<DashboardResponse>(`${environment.apiBaseUrl}/dashboard`, { params: this.toParams(filters) }).pipe(
          map((data) => ({ state: 'loaded', data } as DashboardVm)),
          startWith({ state: 'loading' } as DashboardVm),
          catchError((error) =>
            of({
              state: 'error',
              message: this.normalizeError(error)
            } as DashboardVm)
          )
        )
      ),
      shareReplay({ bufferSize: 1, refCount: true })
    );
  }

  updateFilters(patch: Partial<DashboardFilters>): void {
    this.filtersSubject.next({
      ...this.filtersSubject.value,
      ...patch
    });
  }

  refresh(): void {
    this.manualRefreshSubject.next();
  }

  private toParams(filters: DashboardFilters) {
    return {
      query: filters.query,
      severity: filters.severity,
      period: filters.period
    };
  }

  private normalizeError(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }

    return 'Unable to load monitoring data right now.';
  }
}

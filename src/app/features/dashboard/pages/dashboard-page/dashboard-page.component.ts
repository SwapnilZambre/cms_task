import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime, startWith } from 'rxjs';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';

import { AuthService } from '../../../../core/services/auth.service';
import { DashboardService } from '../../../../core/services/dashboard.service';
import { DashboardFilters, TableColumn } from '../../../../core/models/dashboard.model';
import { ThemeService } from '../../../../core/services/theme.service';
import { ChartComponent } from '../../../../shared/components/chart/chart.component';
import { DataTableComponent } from '../../../../shared/components/data-table/data-table.component';
import { KpiCardComponent } from '../../../../shared/components/kpi-card/kpi-card.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ChartComponent, DataTableComponent, KpiCardComponent],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly formBuilder = inject(FormBuilder);
  private readonly dashboardService = inject(DashboardService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly themeService = inject(ThemeService);

  readonly filtersForm = this.formBuilder.nonNullable.group({
    query: [''],
    severity: ['all'],
    period: ['24h']
  });

  readonly tableColumns: TableColumn[] = [
    { key: 'id', label: 'Alert ID', sortable: true },
    { key: 'source', label: 'Source', sortable: true },
    { key: 'severity', label: 'Severity', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'owner', label: 'Owner', sortable: true },
    { key: 'createdAt', label: 'Created', sortable: true }
  ];

  readonly vm$ = this.dashboardService.vm$;
  readonly user = toSignal(this.authService.user$, { initialValue: null });
  readonly themeLabel = computed(() => this.themeService.label());
  readonly themeIcon = computed(() => this.themeService.icon());
  readonly userInitials = computed(() => {
    const name = this.user()?.name ?? '';
    const parts = name.trim().split(/\s+/).filter(Boolean);

    if (parts.length === 0) {
      return 'U';
    }

    const first = parts[0][0] ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] ?? '' : '';
    return `${first}${last}`.toUpperCase();
  });

  constructor() {
    this.filtersForm.valueChanges
      .pipe(startWith(this.filtersForm.getRawValue()), debounceTime(180), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.dashboardService.updateFilters(value as DashboardFilters));
  }

  refresh(): void {
    this.dashboardService.refresh();
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigate(['/login']);
  }

}

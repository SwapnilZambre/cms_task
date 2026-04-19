import { Injectable } from '@angular/core';

import {
  AlertRow,
  AlertSeverity,
  DashboardFilters,
  DashboardResponse,
  DashboardPeriod,
  KpiSummary,
  ChartPoint
} from '../models/dashboard.model';
import { AuthCredentials, AuthSession, AuthUser } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class MockApiDataService {
  private readonly users: Record<string, { password: string; user: AuthUser }> = {
    'admin@acme.com': {
      password: 'Admin123!',
      user: {
        id: 'usr-001',
        name: 'Avery Stone',
        email: 'admin@acme.com',
        role: 'admin'
      }
    },
    'ops@acme.com': {
      password: 'Ops123!',
      user: {
        id: 'usr-002',
        name: 'Jordan Lee',
        email: 'ops@acme.com',
        role: 'operator'
      }
    }
  };

  private readonly alerts: AlertRow[] = [
    {
      id: 'AL-9081',
      source: 'Payment Gateway',
      severity: 'critical',
      status: 'open',
      owner: 'Nina Patel',
      createdAt: '2026-04-17T08:14:00.000Z'
    },
    {
      id: 'AL-9082',
      source: 'Identity Service',
      severity: 'warning',
      status: 'acknowledged',
      owner: 'Marcus Reed',
      createdAt: '2026-04-17T07:50:00.000Z'
    },
    {
      id: 'AL-9083',
      source: 'Warehouse API',
      severity: 'info',
      status: 'resolved',
      owner: 'Nina Patel',
      createdAt: '2026-04-16T19:22:00.000Z'
    },
    {
      id: 'AL-9084',
      source: 'Billing Queue',
      severity: 'warning',
      status: 'open',
      owner: 'Elena Diaz',
      createdAt: '2026-04-16T15:08:00.000Z'
    },
    {
      id: 'AL-9085',
      source: 'Notification Hub',
      severity: 'critical',
      status: 'acknowledged',
      owner: 'Marcus Reed',
      createdAt: '2026-04-15T12:10:00.000Z'
    },
    {
      id: 'AL-9086',
      source: 'Data Lake',
      severity: 'info',
      status: 'resolved',
      owner: 'Jordan Lee',
      createdAt: '2026-04-14T23:44:00.000Z'
    },
    {
      id: 'AL-9087',
      source: 'Search Index',
      severity: 'warning',
      status: 'open',
      owner: 'Avery Stone',
      createdAt: '2026-04-13T09:01:00.000Z'
    },
    {
      id: 'AL-9088',
      source: 'API Gateway',
      severity: 'critical',
      status: 'open',
      owner: 'Elena Diaz',
      createdAt: '2026-04-12T18:19:00.000Z'
    },
    {
      id: 'AL-9089',
      source: 'Auth Cluster',
      severity: 'info',
      status: 'acknowledged',
      owner: 'Jordan Lee',
      createdAt: '2026-04-11T04:33:00.000Z'
    },
    {
      id: 'AL-9090',
      source: 'Streaming Engine',
      severity: 'warning',
      status: 'resolved',
      owner: 'Nina Patel',
      createdAt: '2026-04-10T10:45:00.000Z'
    },
    {
      id: 'AL-9091',
      source: 'Core Network',
      severity: 'critical',
      status: 'open',
      owner: 'Avery Stone',
      createdAt: '2026-04-18T08:12:00.000Z'
    },
    {
      id: 'AL-9092',
      source: 'Mobile API',
      severity: 'warning',
      status: 'acknowledged',
      owner: 'Elena Diaz',
      createdAt: '2026-04-18T07:48:00.000Z'
    },
    {
      id: 'AL-9093',
      source: 'Search Gateway',
      severity: 'info',
      status: 'resolved',
      owner: 'Marcus Reed',
      createdAt: '2026-04-18T07:15:00.000Z'
    },
    {
      id: 'AL-9094',
      source: 'Cache Cluster',
      severity: 'warning',
      status: 'open',
      owner: 'Nina Patel',
      createdAt: '2026-04-18T06:58:00.000Z'
    },
    {
      id: 'AL-9095',
      source: 'Auth Proxy',
      severity: 'critical',
      status: 'acknowledged',
      owner: 'Jordan Lee',
      createdAt: '2026-04-18T06:21:00.000Z'
    },
    {
      id: 'AL-9096',
      source: 'Billing Service',
      severity: 'info',
      status: 'open',
      owner: 'Elena Diaz',
      createdAt: '2026-04-18T05:47:00.000Z'
    },
    {
      id: 'AL-9097',
      source: 'Reporting Engine',
      severity: 'warning',
      status: 'resolved',
      owner: 'Avery Stone',
      createdAt: '2026-04-18T05:05:00.000Z'
    },
    {
      id: 'AL-9098',
      source: 'Notification Broker',
      severity: 'critical',
      status: 'open',
      owner: 'Marcus Reed',
      createdAt: '2026-04-18T04:32:00.000Z'
    },
    {
      id: 'AL-9099',
      source: 'Payments Queue',
      severity: 'info',
      status: 'acknowledged',
      owner: 'Nina Patel',
      createdAt: '2026-04-18T03:41:00.000Z'
    },
    {
      id: 'AL-9100',
      source: 'Data Sync',
      severity: 'warning',
      status: 'resolved',
      owner: 'Jordan Lee',
      createdAt: '2026-04-18T02:58:00.000Z'
    }
  ];

  authenticate(credentials: AuthCredentials): AuthSession | null {
    const record = this.users[credentials.email.toLowerCase()];
    if (!record || record.password !== credentials.password) {
      return null;
    }

    return {
      token: this.createToken(record.user),
      user: record.user,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60).toISOString()
    };
  }

  buildDashboard(filters: DashboardFilters): DashboardResponse {
    const filteredAlerts = this.filterAlerts(filters);
    const severityCounts = this.countSeverities(filteredAlerts);
    const statusCounts = this.countStatuses(filteredAlerts);
    const summary = this.buildSummary(filteredAlerts, severityCounts);

    return {
      summary,
      lineSeries: this.buildLineSeries(filteredAlerts.length, filters.period),
      barSeries: this.buildBarSeries(severityCounts),
      pieSeries: this.buildPieSeries(statusCounts),
      alerts: filteredAlerts,
      lastUpdated: new Date().toISOString()
    };
  }

  private filterAlerts(filters: DashboardFilters): AlertRow[] {
    const search = filters.query.trim().toLowerCase();
    const minCreatedAt = this.getPeriodStart(filters.period);

    return this.alerts.filter((alert) => {
      const matchesSeverity = filters.severity === 'all' || alert.severity === filters.severity;
      const matchesPeriod = new Date(alert.createdAt).getTime() >= minCreatedAt;
      const matchesQuery =
        !search ||
        [alert.id, alert.source, alert.status, alert.owner, alert.severity]
          .join(' ')
          .toLowerCase()
          .includes(search);

      return matchesSeverity && matchesPeriod && matchesQuery;
    });
  }

  private buildSummary(alerts: AlertRow[], severityCounts: Record<AlertSeverity, number>): KpiSummary {
    const total = alerts.length;
    const criticalWeight = severityCounts.critical * 12;
    const warningWeight = severityCounts.warning * 7;
    const infoWeight = severityCounts.info * 3;
    const health = Math.max(52, Math.min(99, 100 - criticalWeight - warningWeight - infoWeight + Math.round(total / 2)));

    return {
      totalAlerts: total,
      activeUsers: Math.max(18, 120 + total * 4 - severityCounts.critical * 6),
      systemHealth: health
    };
  }

  private buildLineSeries(totalAlerts: number, period: DashboardPeriod): ChartPoint[] {
    const labels = this.getLineLabels(period);
    const base = Math.max(3, totalAlerts + 2);

    return labels.map((label, index) => ({
      label,
      value: Math.max(2, base + Math.round(Math.sin(index + base / 4) * 3) + index)
    }));
  }

  private buildBarSeries(severityCounts: Record<AlertSeverity, number>): ChartPoint[] {
    const total = severityCounts.critical + severityCounts.warning + severityCounts.info || 1;

    return [
      { label: 'Critical', value: severityCounts.critical || 1, color: '#fb7185' },
      { label: 'Warning', value: severityCounts.warning || 1, color: '#fbbf24' },
      { label: 'Info', value: severityCounts.info || 1, color: '#60a5fa' },
      { label: 'Resolved', value: Math.max(1, total - severityCounts.critical), color: '#5eead4' }
    ];
  }

  private buildPieSeries(statusCounts: Record<'open' | 'acknowledged' | 'resolved', number>): ChartPoint[] {
    const total = statusCounts.open + statusCounts.acknowledged + statusCounts.resolved || 1;

    return [
      { label: 'Open', value: statusCounts.open || 1, color: '#fb7185' },
      { label: 'Acknowledged', value: statusCounts.acknowledged || 1, color: '#fbbf24' },
      { label: 'Resolved', value: statusCounts.resolved || 1, color: '#5eead4' }
    ].map((segment) => ({
      ...segment,
      value: Math.max(1, Math.round((segment.value / total) * 100))
    }));
  }

  private countSeverities(alerts: AlertRow[]): Record<AlertSeverity, number> {
    return alerts.reduce(
      (counts, alert) => {
        counts[alert.severity] += 1;
        return counts;
      },
      { critical: 0, warning: 0, info: 0 }
    );
  }

  private countStatuses(alerts: AlertRow[]): Record<'open' | 'acknowledged' | 'resolved', number> {
    return alerts.reduce(
      (counts, alert) => {
        counts[alert.status] += 1;
        return counts;
      },
      { open: 0, acknowledged: 0, resolved: 0 }
    );
  }

  private getLineLabels(period: DashboardPeriod): string[] {
    switch (period) {
      case '24h':
        return ['00h', '03h', '06h', '09h', '12h', '15h', '18h', '21h'];
      case '7d':
        return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      case '30d':
      default:
        return ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];
    }
  }

  private getPeriodStart(period: DashboardPeriod): number {
    const now = Date.now();
    const days = period === '24h' ? 1 : period === '7d' ? 7 : 30;
    return now - days * 24 * 60 * 60 * 1000;
  }

  private createToken(user: AuthUser): string {
    return btoa(`${user.email}:${user.role}:${Date.now()}`);
  }
}

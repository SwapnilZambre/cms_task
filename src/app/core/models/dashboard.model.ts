export type DashboardPeriod = '24h' | '7d' | '30d';
export type AlertSeverity = 'critical' | 'warning' | 'info';
export type AlertStatus = 'open' | 'acknowledged' | 'resolved';

export interface DashboardFilters {
  query: string;
  severity: AlertSeverity | 'all';
  period: DashboardPeriod;
}

export interface KpiSummary {
  totalAlerts: number;
  activeUsers: number;
  systemHealth: number;
}

export interface ChartPoint {
  label: string;
  value: number;
  color?: string;
}

export interface AlertRow {
  [key: string]: string | number | boolean | null | undefined;
  id: string;
  source: string;
  severity: AlertSeverity;
  status: AlertStatus;
  owner: string;
  createdAt: string;
}


export interface DashboardResponse {
  summary: KpiSummary;
  lineSeries: ChartPoint[];
  barSeries: ChartPoint[];
  pieSeries: ChartPoint[];
  alerts: AlertRow[];
  lastUpdated: string;
}

export type DashboardVm =
  | { state: 'loading' }
  | { state: 'error'; message: string }
  | { state: 'loaded'; data: DashboardResponse };

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
}


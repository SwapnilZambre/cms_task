import { CommonModule, DOCUMENT } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Inject,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';

import { ChartPoint } from '../../../core/models/dashboard.model';

Chart.register(...registerables);

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() type: 'line' | 'bar' | 'pie' = 'line';
  @Input() data: ChartPoint[] = [];

  @ViewChild('chartCanvas') private chartCanvas?: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;
  private viewInitialized = false;

  constructor(@Inject(DOCUMENT) private readonly document: Document) {}

  get hasData(): boolean {
    return this.data.length > 0;
  }

  ngAfterViewInit(): void {
    this.viewInitialized = true;
    this.renderChart();
  }

  ngOnChanges(_: SimpleChanges): void {
    if (!this.viewInitialized) {
      return;
    }

    this.renderChart();
  }

  ngOnDestroy(): void {
    this.destroyChart();
  }

  private renderChart(): void {
    if (!this.chartCanvas) {
      return;
    }

    if (!this.hasData) {
      this.destroyChart();
      return;
    }

    const canvas = this.chartCanvas.nativeElement;
    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    this.destroyChart();
    this.chart = new Chart(context, this.buildConfig());
  }

  private buildConfig(): ChartConfiguration {
    const colors = this.getThemeColors();
    const labels = this.data.map((point) => point.label);
    const values = this.data.map((point) => point.value);
    const palette = this.data.map((point, index) => point.color ?? colors.series[index % colors.series.length]);

    if (this.type === 'pie') {
      return {
        type: 'doughnut',
        data: {
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: palette,
              borderColor: colors.surface,
              borderWidth: 2,
              hoverOffset: 8
            }
          ]
        },
        options: this.buildOptions('doughnut', colors)
      };
    }

    const chartType: ChartType = this.type;
    const dataset =
      this.type === 'line'
        ? {
            label: this.title,
            data: values,
            borderColor: palette[0],
            backgroundColor: this.hexToRgba(palette[0], 0.18),
            fill: true,
            tension: 0.35,
            borderWidth: 3,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: palette[0],
            pointBorderColor: colors.surface,
            pointBorderWidth: 2
          }
        : {
            label: this.title,
            data: values,
            backgroundColor: palette,
            borderRadius: 10,
            borderSkipped: false
          };

    return {
      type: chartType,
      data: {
        labels,
        datasets: [dataset]
      },
      options: this.buildOptions(chartType, colors)
    };
  }

  private buildOptions(type: ChartType, colors: ThemeColors): ChartConfiguration['options'] {
    const cartesian = type === 'line' || type === 'bar';

    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 500
      },
      plugins: {
        legend: {
          display: type !== 'line',
          position: type === 'doughnut' ? 'bottom' : 'top',
          labels: {
            color: colors.text,
            usePointStyle: true,
            boxWidth: 10,
            boxHeight: 10,
            padding: 16
          }
        },
        tooltip: {
          backgroundColor: colors.surfaceStrong,
          titleColor: colors.text,
          bodyColor: colors.text,
          borderColor: colors.border,
          borderWidth: 1,
          padding: 12
        }
      },
      scales: cartesian
        ? {
            x: {
              ticks: {
                color: colors.muted
              },
              grid: {
                display: false
              },
              border: {
                color: colors.border
              }
            },
            y: {
              beginAtZero: true,
              ticks: {
                color: colors.muted
              },
              grid: {
                color: colors.grid
              },
              border: {
                color: colors.border
              }
            }
          }
        : undefined
    };
  }

  private getThemeColors(): ThemeColors {
    const computedStyle = this.document.defaultView
      ? this.document.defaultView.getComputedStyle(this.document.documentElement)
      : null;

    const read = (name: string, fallback: string) => computedStyle?.getPropertyValue(name).trim() || fallback;

    return {
      text: read('--text', '#0f172a'),
      muted: read('--muted', '#64748b'),
      border: read('--border', '#dbe3f0'),
      surface: read('--surface', '#ffffff'),
      surfaceStrong: read('--surface-strong', '#f8fafc'),
      grid: this.hexToRgba(read('--border', '#dbe3f0'), 0.45),
      series: [
        read('--primary', '#2563eb'),
        '#fb7185',
        '#fbbf24',
        '#5eead4',
        '#60a5fa',
        '#a78bfa'
      ]
    };
  }

  private hexToRgba(color: string, alpha: number): string {
    const hex = color.replace('#', '').trim();
    if (hex.length !== 6) {
      return color;
    }

    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);

    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  private destroyChart(): void {
    this.chart?.destroy();
    this.chart = undefined;
  }
}

interface ThemeColors {
  text: string;
  muted: string;
  border: string;
  surface: string;
  surfaceStrong: string;
  grid: string;
  series: string[];
}

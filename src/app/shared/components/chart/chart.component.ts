import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { ChartPoint } from '../../../core/models/dashboard.model';

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChartComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() type: 'line' | 'bar' | 'pie' = 'line';
  @Input() data: ChartPoint[] = [];

  get hasData(): boolean {
    return this.data.length > 0;
  }

  get maxValue(): number {
    return Math.max(...this.data.map((point) => point.value), 1);
  }

  get linePoints(): string {
    if (!this.data.length) {
      return '';
    }

    const step = 100 / Math.max(this.data.length - 1, 1);
    return this.data
      .map((point, index) => {
        const x = index * step;
        const y = 100 - (point.value / this.maxValue) * 100;
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(' ');
  }

  get lineAreaPath(): string {
    if (!this.data.length) {
      return '';
    }

    const step = 100 / Math.max(this.data.length - 1, 1);
    const points = this.data.map((point, index) => {
      const x = index * step;
      const y = 100 - (point.value / this.maxValue) * 100;
      return `${x.toFixed(2)} ${y.toFixed(2)}`;
    });

    return `M 0 100 L ${points.join(' L ')} L 100 100 Z`;
  }

  get pieGradient(): string {
    if (!this.data.length) {
      return 'conic-gradient(#cbd5e1 0% 100%)';
    }

    const total = this.data.reduce((sum, point) => sum + point.value, 0) || 1;
    let cursor = 0;

    return `conic-gradient(${this.data
      .map((point) => {
        const start = cursor;
        const stop = cursor + (point.value / total) * 100;
        cursor = stop;
        return `${point.color ?? '#5eead4'} ${start.toFixed(2)}% ${stop.toFixed(2)}%`;
      })
      .join(', ')})`;
  }

  barHeight(point: ChartPoint): number {
    return Math.max(10, Math.round((point.value / this.maxValue) * 100));
  }

  trackByLabel(_: number, point: ChartPoint): string {
    return point.label;
  }
}

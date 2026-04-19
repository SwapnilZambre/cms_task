import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { ChartComponent } from './components/chart/chart.component';
import { DataTableComponent } from './components/data-table/data-table.component';
import { KpiCardComponent } from './components/kpi-card/kpi-card.component';

@NgModule({
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ChartComponent, DataTableComponent, KpiCardComponent],
  exports: [CommonModule, FormsModule, ReactiveFormsModule, ChartComponent, DataTableComponent, KpiCardComponent]
})
export class SharedModule {}

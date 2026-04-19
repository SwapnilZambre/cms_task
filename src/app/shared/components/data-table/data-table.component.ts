import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, combineLatest, debounceTime, map, Observable, shareReplay, startWith } from 'rxjs';

import { TableColumn } from '../../../core/models/dashboard.model';

type TableRow = Record<string, string | number | boolean | null | undefined>;
type SortDirection = 'asc' | 'desc';

interface SortState {
  key: string;
  direction: SortDirection;
}

interface PageState {
  index: number;
  size: number;
}

interface TableVm {
  rows: TableRow[];
  filteredCount: number;
  totalCount: number;
  pageIndex: number;
  pageSize: number;
  pageCount: number;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './data-table.component.html',
  styleUrl: './data-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DataTableComponent implements OnChanges {
  @Input() title = 'Alerts';
  @Input() subtitle = '';
  @Input() columns: TableColumn[] = [];
  @Input() rows: TableRow[] = [];
  @Input() loading = false;
  @Input() error = '';
  @Input() emptyMessage = 'No matching records were found.';
  @Input() pageSize = 5;

  @Output() rowSelected = new EventEmitter<TableRow>();

  readonly searchControl = new FormControl('', { nonNullable: true });

  private readonly rowsSubject = new BehaviorSubject<TableRow[]>([]);
  private readonly sortSubject = new BehaviorSubject<SortState>({ key: '', direction: 'desc' });
  private readonly pageSubject = new BehaviorSubject<PageState>({ index: 0, size: this.pageSize });

  readonly vm$: Observable<TableVm> = combineLatest([
    this.rowsSubject.asObservable(),
    this.searchControl.valueChanges.pipe(startWith(this.searchControl.value), debounceTime(180)),
    this.sortSubject.asObservable(),
    this.pageSubject.asObservable()
  ]).pipe(
    map(([rows, search, sort, page]) => {
      const filtered = this.filterRows(rows, search);
      const sorted = this.sortRows(filtered, sort);
      const pageCount = Math.max(1, Math.ceil(sorted.length / page.size));
      const nextIndex = Math.min(page.index, pageCount - 1);
      const start = nextIndex * page.size;

      return {
        rows: sorted.slice(start, start + page.size),
        filteredCount: sorted.length,
        totalCount: rows.length,
        pageIndex: nextIndex,
        pageSize: page.size,
        pageCount
      };
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['rows']) {
      this.rowsSubject.next([...this.rows]);
      this.resetPaging();
    }

    if (changes['pageSize']) {
      this.pageSubject.next({ ...this.pageSubject.value, size: this.pageSize });
    }
  }

  selectRow(row: TableRow): void {
    this.rowSelected.emit(row);
  }

  setSort(column: TableColumn): void {
    if (!column.sortable) {
      return;
    }

    const current = this.sortSubject.value;
    const nextDirection: SortDirection =
      current.key === column.key && current.direction === 'asc' ? 'desc' : 'asc';

    this.sortSubject.next({ key: column.key, direction: nextDirection });
    this.resetPaging();
  }

  previousPage(): void {
    const current = this.pageSubject.value;
    this.pageSubject.next({ ...current, index: Math.max(0, current.index - 1) });
  }

  nextPage(vm: TableVm): void {
    const current = this.pageSubject.value;
    this.pageSubject.next({ ...current, index: Math.min(vm.pageCount - 1, current.index + 1) });
  }

  setPageSize(size: number): void {
    this.pageSubject.next({ index: 0, size });
  }

  setPageSizeFromEvent(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    if (!Number.isNaN(value)) {
      this.setPageSize(value);
    }
  }

  trackByColumn(_: number, column: TableColumn): string {
    return column.key;
  }

  trackByRow(_: number, row: TableRow): string {
    return String(row['id'] ?? row['source'] ?? row['createdAt'] ?? _);
  }

  cellValue(row: TableRow, column: TableColumn): string {
    const value = row[column.key];
    if (value === null || value === undefined) {
      return '—';
    }

    if (column.key === 'createdAt' && typeof value === 'string') {
      return new Date(value).toLocaleString();
    }

    return String(value);
  }

  statusTone(value: string | number | boolean | null | undefined): string {
    return String(value ?? '').toLowerCase();
  }

  statusClass(value: string | number | boolean | null | undefined): string {
    const tone = this.statusTone(value);

    switch (tone) {
      case 'critical':
      case 'open':
        return 'status-chip--critical';
      case 'warning':
      case 'acknowledged':
        return 'status-chip--warning';
      case 'info':
      case 'resolved':
      default:
        return 'status-chip--info';
    }
  }

  private filterRows(rows: TableRow[], search: string): TableRow[] {
    const needle = search.trim().toLowerCase();
    if (!needle) {
      return rows;
    }

    return rows.filter((row) =>
      Object.values(row)
        .join(' ')
        .toLowerCase()
        .includes(needle)
    );
  }

  private sortRows(rows: TableRow[], sort: SortState): TableRow[] {
    if (!sort.key) {
      return [...rows];
    }

    return [...rows].sort((left, right) => {
      const a = left[sort.key];
      const b = right[sort.key];
      const leftValue = typeof a === 'number' ? a : String(a ?? '').toLowerCase();
      const rightValue = typeof b === 'number' ? b : String(b ?? '').toLowerCase();

      if (leftValue < rightValue) {
        return sort.direction === 'asc' ? -1 : 1;
      }

      if (leftValue > rightValue) {
        return sort.direction === 'asc' ? 1 : -1;
      }

      return 0;
    });
  }

  private resetPaging(): void {
    this.pageSubject.next({ ...this.pageSubject.value, index: 0 });
  }
}

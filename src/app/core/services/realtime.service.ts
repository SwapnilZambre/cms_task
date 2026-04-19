import { Injectable } from '@angular/core';
import { interval, map, shareReplay, startWith } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RealtimeService {
  readonly tick$ = interval(50000).pipe(
    startWith(0),
    map(() => Date.now()),
    shareReplay({ bufferSize: 1, refCount: true })
  );
}


import { Inject, Injectable } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { computed, effect, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly themeSignal = signal<ThemeMode>('light');

  readonly theme = this.themeSignal.asReadonly();
  readonly label = computed(() => (this.themeSignal() === 'dark' ? 'Light mode' : 'Dark mode'));
  readonly icon = computed(() => (this.themeSignal() === 'dark' ? 'light_mode' : 'dark_mode'));

  constructor(@Inject(DOCUMENT) private readonly document: Document) {
    const initialTheme = this.getInitialTheme();
    this.themeSignal.set(initialTheme);

    effect(() => {
      this.applyTheme(this.themeSignal());
    });
  }

  toggleTheme(): void {
    this.themeSignal.update((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  private getInitialTheme(): ThemeMode {
    const view = this.document?.defaultView;
    const savedTheme = view?.localStorage.getItem('theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }

    const prefersDark = view?.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    return prefersDark ? 'dark' : 'light';
  }

  private applyTheme(theme: ThemeMode): void {
    this.document.documentElement.setAttribute('data-theme', theme);
    this.document.defaultView?.localStorage.setItem('theme', theme);
  }
}

import { Injectable, effect, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'ccg.theme';

/**
 * Light or dark. Starts from the OS setting until the user picks one with the toggle;
 * that choice is remembered.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {

  private document = inject(DOCUMENT);
  private media = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)') ?? null;

  readonly theme = signal<Theme>(this.initialTheme());

  constructor() {
    effect(() => {
      this.document.documentElement.dataset['theme'] = this.theme();
    });
    // Follow the OS while no explicit choice has been stored.
    this.media?.addEventListener('change', event => {
      if (this.stored() === null) {
        this.theme.set(event.matches ? 'dark' : 'light');
      }
    });
  }

  toggle(): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    try {
      this.document.defaultView?.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the choice then lasts for the session only.
    }
  }

  private stored(): Theme | null {
    try {
      const value = this.document.defaultView?.localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  private initialTheme(): Theme {
    return this.stored() ?? (this.media?.matches ? 'dark' : 'light');
  }

}

import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import type { IConfig } from 'json-schema-to-case-class';

const STORAGE_KEY = 'ccg.config';
const GROUPS_KEY = 'ccg.groups';

/** Remembers the converter options between visits. */
@Injectable({ providedIn: 'root' })
export class PreferencesService {

  private storage = inject(DOCUMENT).defaultView?.localStorage ?? null;

  loadConfig(fallback: IConfig): IConfig {
    try {
      const raw = this.storage?.getItem(STORAGE_KEY);
      return raw ? { ...fallback, ...(JSON.parse(raw) as IConfig) } : fallback;
    } catch {
      return fallback;
    }
  }

  saveConfig(config: IConfig): void {
    try {
      this.storage?.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Storage can be blocked; options then last for the session only.
    }
  }

  /** Which settings groups are open. */
  loadOpenGroups(fallback: readonly string[]): string[] {
    try {
      const raw = this.storage?.getItem(GROUPS_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.every(item => typeof item === 'string') ? parsed : [...fallback];
    } catch {
      return [...fallback];
    }
  }

  saveOpenGroups(groups: readonly string[]): void {
    try {
      this.storage?.setItem(GROUPS_KEY, JSON.stringify(groups));
    } catch {
      // Storage can be blocked; the groups then reset on the next visit.
    }
  }

}

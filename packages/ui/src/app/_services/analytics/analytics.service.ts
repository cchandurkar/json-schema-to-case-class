import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { Analytics, initializeAnalytics, isSupported, logEvent, setDefaultEventParameters } from 'firebase/analytics';

import { environment } from '../../../environments/environment';
import pkgInfo from '../../../../package.json';

/**
 * Thin wrapper over the modular Firebase Analytics SDK.
 * Events logged before the SDK finishes initializing (or in unsupported
 * browsers) are dropped silently.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {

  private analytics: Analytics | null = null;

  constructor() {
    isSupported()
      .then(supported => {
        if (!supported) return;
        const app = initializeApp(environment.firebase);
        this.analytics = initializeAnalytics(app, { config: { debug_mode: !environment.production } });
        setDefaultEventParameters({ app_name: 'CaseClassGenerator', app_version: pkgInfo.version });
      })
      .catch(() => { /* analytics is best-effort */ });
  }

  logEvent(eventName: string, params: Record<string, unknown> = {}): void {
    if (this.analytics) {
      logEvent(this.analytics, eventName, params);
    }
  }

}

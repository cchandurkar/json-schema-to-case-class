import { Provider } from '@angular/core';
import { vi } from 'vitest';
import { AnalyticsService } from './_services/analytics/analytics.service';

/** Replaces the Firebase-backed analytics service in tests. */
export const analyticsStub = (): Provider => ({
  provide: AnalyticsService,
  useValue: { logEvent: vi.fn() }
});

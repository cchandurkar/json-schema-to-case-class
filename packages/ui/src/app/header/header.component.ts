import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import type { IconNode } from 'lucide';

import { BRAND_ICONS, ICONS } from '../_common/icons';
import { IconComponent } from '../_common/icon/icon.component';
import { AnalyticsService } from '../_services/analytics/analytics.service';
import { ThemeService } from '../_services/theme/theme.service';

interface NavLink {
  label: string;
  href: string;
  analyticsKey: string;
  /** A brand logo shown before the label. */
  logo?: IconNode;
}

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CdkMenu, CdkMenuItem, CdkMenuTrigger, IconComponent],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {

  private analytics = inject(AnalyticsService);
  protected readonly themeService = inject(ThemeService);

  readonly clearEditor = output<void>();
  readonly importUrl = output<void>();
  readonly fileSelected = output<File>();

  protected readonly icons = ICONS;

  protected readonly primaryLinks: readonly NavLink[] = [
    { label: 'GitHub', href: 'https://github.com/cchandurkar/json-schema-to-case-class', analyticsKey: 'github', logo: BRAND_ICONS.github },
    { label: 'npm', href: 'https://www.npmjs.com/package/json-schema-to-case-class', analyticsKey: 'npm', logo: BRAND_ICONS.npm }
  ];

  protected readonly aboutLinks: readonly NavLink[] = [
    { label: 'Report an issue', href: 'https://github.com/cchandurkar/json-schema-to-case-class/issues', analyticsKey: 'issues' },
    { label: 'Follow on Twitter', href: 'https://twitter.com/cchandurkar', analyticsKey: 'twitter' },
    { label: 'Connect on LinkedIn', href: 'https://www.linkedin.com/in/cchandurkar/', analyticsKey: 'linkedin' }
  ];

  onFileChosen(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.item(0);
    if (file) {
      this.fileSelected.emit(file);
    }
    // Allows choosing the same file again.
    input.value = '';
  }

  trackLink(which: string): void {
    this.analytics.logEvent('Action.URLClicked', { which });
  }

}

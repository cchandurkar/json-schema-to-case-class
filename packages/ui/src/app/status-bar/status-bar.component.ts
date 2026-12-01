import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { ICONS } from '../_common/icons';
import { IconComponent } from '../_common/icon/icon.component';

/** One line along the bottom: is the schema valid, what did it produce, which version is this. */
@Component({
  selector: 'app-status-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <div class="status-group">
      <span class="status-live" role="status" aria-live="polite">
        @if (errorCount() > 0) {
          <button type="button" class="status status-error" (click)="problemsClick.emit()">
            <app-icon [icon]="icons.error" [size]="14" />{{ errorCount() }} {{ errorCount() === 1 ? 'error' : 'errors' }}
          </button>
        } @else if (hasOutput()) {
          <span class="status status-ok"><app-icon [icon]="icons.ok" [size]="14" />Schema converted</span>
        } @else {
          <span class="status">Empty</span>
        }
        @if (notice(); as note) {
          <span class="status status-warning"><app-icon [icon]="icons.warning" [size]="14" />{{ note }}</span>
        }
        @if (warningCount() > 0) {
          <button type="button" class="status status-warning" (click)="problemsClick.emit()">
            <app-icon [icon]="icons.warning" [size]="14" />{{ warningCount() }} {{ warningCount() === 1 ? 'warning' : 'warnings' }}
          </button>
        }
      </span>
    </div>
    <div class="status-group figures">
      @if (summary(); as text) { <span>{{ text }}</span> }
      <span>v{{ version() }}</span>
    </div>
  `,
  styles: [`
    :host {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 24px;
      padding: 0 12px;
      background: var(--raised);
      font: 400 12px / 1 var(--font-sans);
      color: var(--ink-2);
    }
    .status-group, .status-live { display: flex; align-items: center; gap: 16px; min-width: 0; white-space: nowrap; }
    .figures { font-family: var(--font-mono); }
    .status { display: inline-flex; align-items: center; gap: 5px; }
    button.status { padding: 4px 0; background: transparent; border: 0; font: inherit; }
    button.status:hover { text-decoration: underline; }
    .status-ok app-icon { color: var(--ok); }
    .status-error { color: var(--err); }
    .status-warning { color: var(--warn); }
  `]
})
export class StatusBarComponent {

  readonly errorCount = input(0);
  readonly warningCount = input(0);
  readonly hasOutput = input(false);
  readonly classCount = input(0);
  readonly lineCount = input(0);
  /** An extra note, e.g. that the last valid settings are in use. */
  readonly notice = input('');
  readonly version = input.required<string>();

  /** The user asked to see the problems. */
  readonly problemsClick = output<void>();

  protected readonly icons = ICONS;

  protected readonly summary = computed(() => {
    if (this.classCount() === 0) return '';
    const classes = `${this.classCount()} ${this.classCount() === 1 ? 'class' : 'classes'}`;
    return `${classes} · ${this.lineCount()} lines`;
  });

}

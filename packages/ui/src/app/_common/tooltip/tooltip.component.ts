import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

/** The bubble shown by `TooltipDirective`. Hidden from assistive tech: the host already has an accessible name. */
@Component({
  selector: 'app-tooltip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: '<div class="tooltip">{{ text() }}</div>',
  styleUrls: ['./tooltip.component.scss']
})
export class TooltipComponent {
  readonly text = signal('');
}

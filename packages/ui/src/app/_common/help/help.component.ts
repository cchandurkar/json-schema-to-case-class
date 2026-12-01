import { ChangeDetectionStrategy, Component, ElementRef, input, signal, viewChild } from '@angular/core';
import { CdkConnectedOverlay, CdkOverlayOrigin, type ConnectedPosition } from '@angular/cdk/overlay';

import { ICONS } from '../icons';
import { IconComponent } from '../icon/icon.component';

const POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 6 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -6 },
  { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 6 }
];

/**
 * A (?) button that opens a short explanation. It opens on click, tap, Enter or Space (never on hover, so
 * it works on touch), closes on Escape or an outside click, and keeps focus on the button.
 * The same text is also exposed to screen readers as the control's description, so nobody has to open it:
 * point the control's `aria-describedby` at `help-<topic>`.
 */
@Component({
  selector: 'app-help',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CdkConnectedOverlay, CdkOverlayOrigin, IconComponent],
  template: `
    <button type="button"
            #trigger
            cdkOverlayOrigin
            #origin="cdkOverlayOrigin"
            class="help-btn"
            [attr.aria-label]="'About ' + label()"
            [attr.aria-expanded]="isOpen()"
            (click)="isOpen.set(!isOpen())">
      <app-icon [icon]="icons.help" [size]="14" />
    </button>
    <span class="visually-hidden" [id]="'help-' + topic()">{{ help().join(' ') }}</span>
    <ng-template cdkConnectedOverlay
                 [cdkConnectedOverlayOrigin]="origin"
                 [cdkConnectedOverlayOpen]="isOpen()"
                 [cdkConnectedOverlayPositions]="positions"
                 (overlayOutsideClick)="closeOnOutsideClick($event)"
                 (overlayKeydown)="closeOnEscape($event)"
                 (detach)="isOpen.set(false)">
      <div class="popover" role="note">
        @for (line of help(); track $index) {
          <p>{{ line }}</p>
        }
      </div>
    </ng-template>
  `,
  styleUrls: ['./help.component.scss']
})
export class HelpComponent {

  /** What the help is about, e.g. "Scaladoc". Names the button. */
  readonly label = input.required<string>();
  /** The explanation, one short paragraph per entry. */
  readonly help = input.required<readonly string[]>();
  /** Names the setting; the visually hidden description's id is `help-<topic>`. (Not `id`, which would land on the host element.) */
  readonly topic = input.required<string>();

  protected readonly icons = ICONS;
  protected readonly positions = POSITIONS;
  protected readonly isOpen = signal(false);

  private trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  closeOnOutsideClick(event: MouseEvent): void {
    // A click on the button toggles it itself.
    if (!this.trigger().nativeElement.contains(event.target as Node)) {
      this.isOpen.set(false);
    }
  }

  closeOnEscape(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.isOpen.set(false);
      this.trigger().nativeElement.focus();
    }
  }

}

import { Directive, ElementRef, HostListener, OnDestroy, inject, input } from '@angular/core';
import { Overlay, type OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';

import { TooltipComponent } from './tooltip.component';

const SHOW_DELAY_MS = 350;

/**
 * A custom tooltip in place of the browser's `title` bubble.
 * It appears after a short hover or when the element is reached with the keyboard (not when it is clicked),
 * and goes away on leave, blur, click or Escape. It labels icon-only buttons visually; the button keeps its own
 * `aria-label`, so the bubble is hidden from assistive tech.
 */
@Directive({ selector: '[appTooltip]' })
export class TooltipDirective implements OnDestroy {

  readonly appTooltip = input.required<string>();

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private overlay = inject(Overlay);
  private overlayRef: OverlayRef | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private pointerDown = false;

  @HostListener('mouseenter')
  onEnter(): void {
    this.cancelTimer();
    this.timer = setTimeout(() => this.show(), SHOW_DELAY_MS);
  }

  @HostListener('mouseleave')
  onLeave(): void {
    this.hide();
  }

  @HostListener('mousedown')
  onMouseDown(): void {
    // A click is not a reason to show a label for the thing just clicked.
    this.pointerDown = true;
    this.hide();
  }

  @HostListener('focus')
  onFocus(): void {
    if (!this.pointerDown) this.show();
  }

  @HostListener('blur')
  onBlur(): void {
    this.pointerDown = false;
    this.hide();
  }

  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    this.pointerDown = false;
    if (event.key === 'Escape') this.hide();
  }

  ngOnDestroy(): void {
    this.hide();
  }

  private show(): void {
    this.cancelTimer();
    const text = this.appTooltip();
    if (this.overlayRef || !text) return;

    this.overlayRef = this.overlay.create({
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(this.host)
        .withPositions([
          { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: 6 },
          { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -6 }
        ])
        .withPush(true),
      scrollStrategy: this.overlay.scrollStrategies.close()
    });
    this.overlayRef.attach(new ComponentPortal(TooltipComponent)).instance.text.set(text);
  }

  private hide(): void {
    this.cancelTimer();
    this.overlayRef?.dispose();
    this.overlayRef = null;
  }

  private cancelTimer(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

}

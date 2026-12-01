import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { TooltipDirective } from './tooltip.directive';

@Component({
  imports: [TooltipDirective],
  template: '<button type="button" aria-label="Indent JSON" [appTooltip]="text()">i</button>'
})
class HostComponent {
  text = signal('Indent JSON');
}

describe('TooltipDirective', () => {

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => { vi.useRealTimers(); TestBed.resetTestingModule(); });

  const setup = () => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const bubble = () => document.querySelector('.tooltip');
    const flush = () => { fixture.detectChanges(); TestBed.tick(); fixture.detectChanges(); };
    return { fixture, button, bubble, flush };
  };

  it('shows after a short hover, not at once', () => {
    const { button, bubble, flush } = setup();
    button.dispatchEvent(new Event('mouseenter'));
    vi.advanceTimersByTime(100);
    flush();
    expect(bubble()).toBeNull();
    vi.advanceTimersByTime(300);
    flush();
    expect(bubble()?.textContent).toBe('Indent JSON');
  });

  it('is a custom bubble, hidden from assistive tech, and the button keeps its own name', () => {
    const { button, bubble, flush } = setup();
    button.dispatchEvent(new Event('mouseenter'));
    vi.advanceTimersByTime(400);
    flush();
    expect(bubble()?.closest('app-tooltip')?.getAttribute('aria-hidden')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Indent JSON');
    expect(button.hasAttribute('title')).toBe(false);
  });

  it('goes away when the pointer leaves', () => {
    const { button, bubble, flush } = setup();
    button.dispatchEvent(new Event('mouseenter'));
    vi.advanceTimersByTime(400);
    flush();
    button.dispatchEvent(new Event('mouseleave'));
    flush();
    expect(bubble()).toBeNull();
  });

  it('does not appear if the pointer leaves before the delay', () => {
    const { button, bubble, flush } = setup();
    button.dispatchEvent(new Event('mouseenter'));
    vi.advanceTimersByTime(200);
    button.dispatchEvent(new Event('mouseleave'));
    vi.advanceTimersByTime(500);
    flush();
    expect(bubble()).toBeNull();
  });

  it('shows on keyboard focus, and Escape or blur hides it', () => {
    const { button, bubble, flush } = setup();
    button.dispatchEvent(new Event('focus'));
    flush();
    expect(bubble()).not.toBeNull();
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    flush();
    expect(bubble()).toBeNull();
    button.dispatchEvent(new Event('focus'));
    flush();
    button.dispatchEvent(new Event('blur'));
    flush();
    expect(bubble()).toBeNull();
  });

  it('does not label a button that was just clicked with the mouse', () => {
    const { button, bubble, flush } = setup();
    button.dispatchEvent(new Event('mousedown'));
    button.dispatchEvent(new Event('focus'));
    flush();
    expect(bubble()).toBeNull();
  });

  it('removes the bubble when the element is destroyed', () => {
    const { fixture, button, bubble, flush } = setup();
    button.dispatchEvent(new Event('mouseenter'));
    vi.advanceTimersByTime(400);
    flush();
    fixture.destroy();
    expect(bubble()).toBeNull();
  });

});

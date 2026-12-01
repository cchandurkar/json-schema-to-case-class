import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HelpComponent } from './help.component';

@Component({
  imports: [HelpComponent],
  template: '<app-help label="Scaladoc" topic="scaladoc" [help]="lines" />'
})
class HostComponent {
  lines = ['Adds doc comments.', 'Second line.'];
}

describe('HelpComponent', () => {

  const setup = () => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.help-btn');
    const popover = () => document.querySelector('.popover');
    const flush = () => { fixture.detectChanges(); TestBed.tick(); fixture.detectChanges(); };
    return { fixture, button, popover, flush };
  };

  afterEach(() => TestBed.resetTestingModule());

  it('is a named button that starts closed', () => {
    const { button, popover } = setup();
    expect(button.getAttribute('aria-label')).toBe('About Scaladoc');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(popover()).toBeNull();
  });

  it('opens on click with every line, and closes on a second click', () => {
    const { button, popover, flush } = setup();
    button.click();
    flush();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(popover()?.querySelectorAll('p')).toHaveLength(2);
    expect(popover()?.textContent).toContain('Adds doc comments.');
    button.click();
    flush();
    expect(popover()).toBeNull();
  });

  it('closes on Escape and keeps focus on the button', () => {
    const { button, popover, flush } = setup();
    button.click();
    flush();
    button.focus();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    flush();
    expect(popover()).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('closes on a click elsewhere', () => {
    const { button, popover, flush } = setup();
    button.click();
    flush();
    document.body.click();
    flush();
    expect(popover()).toBeNull();
  });

  it('also offers the text as a description that screen readers can reach without opening it', () => {
    const { fixture } = setup();
    expect(fixture.nativeElement.querySelector('#help-scaladoc').textContent).toBe('Adds doc comments. Second line.');
  });

});

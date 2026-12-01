import { TestBed } from '@angular/core/testing';
import { IconComponent } from './icon.component';
import { ICONS } from '../icons';

describe('IconComponent', () => {

  it('draws every element of the icon and hides it from assistive tech', () => {
    const fixture = TestBed.createComponent(IconComponent);
    fixture.componentRef.setInput('icon', ICONS.copy);
    fixture.componentRef.setInput('size', 20);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelectorAll('svg > *')).toHaveLength(ICONS.copy.length);
    expect(element.querySelector('svg rect')).not.toBeNull();
    expect(element.getAttribute('aria-hidden')).toBe('true');
    expect(element.style.width).toBe('20px');
  });

  it('can draw every icon the app uses', () => {
    for (const [name, icon] of Object.entries(ICONS)) {
      const fixture = TestBed.createComponent(IconComponent);
      fixture.componentRef.setInput('icon', icon);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('svg > *').length, name).toBe(icon.length);
    }
  });

});

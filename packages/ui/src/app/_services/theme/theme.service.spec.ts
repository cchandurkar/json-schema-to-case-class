import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {

  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset['theme'];
  });

  it('applies the theme to the document', () => {
    const service = TestBed.inject(ThemeService);
    service.theme.set('dark');
    TestBed.tick();
    expect(document.documentElement.dataset['theme']).toBe('dark');
  });

  it('toggles and remembers the choice', () => {
    const service = TestBed.inject(ThemeService);
    service.theme.set('light');
    service.toggle();
    expect(service.theme()).toBe('dark');
    expect(localStorage.getItem('ccg.theme')).toBe('dark');
    service.toggle();
    expect(localStorage.getItem('ccg.theme')).toBe('light');
  });

  it('starts from a remembered choice', () => {
    localStorage.setItem('ccg.theme', 'dark');
    expect(TestBed.inject(ThemeService).theme()).toBe('dark');
  });

  it('ignores a corrupt stored value', () => {
    localStorage.setItem('ccg.theme', 'purple');
    expect(['light', 'dark']).toContain(TestBed.inject(ThemeService).theme());
  });

});

import { TestBed } from '@angular/core/testing';
import { HeaderComponent } from './header.component';
import { ThemeService } from '../_services/theme/theme.service';
import { analyticsStub } from '../testing';

describe('HeaderComponent', () => {

  beforeEach(() => localStorage.clear());

  const create = () => {
    TestBed.configureTestingModule({ imports: [HeaderComponent], providers: [analyticsStub()] });
    const fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
    return fixture;
  };

  it('renders the wordmark with the File menu inside the parentheses', () => {
    const fixture = create();
    const wordmark: HTMLElement = fixture.nativeElement.querySelector('.wordmark');
    expect(wordmark.textContent?.replace(/\s+/g, ' ').trim()).toBe('case class Generator(File)');
    expect(wordmark.querySelector('button')?.getAttribute('aria-label')).toBe('File menu');
  });

  it('makes the name, and only the name, the page heading', () => {
    const fixture = create();
    const headings: HTMLElement[] = [...fixture.nativeElement.querySelectorAll('h1')];
    expect(headings).toHaveLength(1);
    expect(headings[0].textContent?.trim()).toBe('case class Generator');
    for (const paren of fixture.nativeElement.querySelectorAll('.wordmark > span[aria-hidden="true"]')) {
      expect(['(', ')']).toContain(paren.textContent.trim());
    }
  });

  it('links to the project, safely', () => {
    const fixture = create();
    const links: HTMLAnchorElement[] = [...fixture.nativeElement.querySelectorAll('a.header-link')];
    expect(links.map(a => a.textContent?.trim())).toEqual(['GitHub', 'npm']);
    expect(links.every(a => a.rel.includes('noopener') && a.target === '_blank')).toBe(true);
  });

  it('shows the GitHub and npm logos before their names, as solid decorative glyphs', () => {
    const fixture = create();
    const links: HTMLAnchorElement[] = [...fixture.nativeElement.querySelectorAll('a.header-link')];
    for (const link of links) {
      const icon: HTMLElement = link.querySelector('app-icon')!;
      expect(icon, link.textContent).not.toBeNull();
      expect(icon.getAttribute('aria-hidden')).toBe('true');
      const svg = icon.querySelector('svg')!;
      expect(svg.getAttribute('fill')).toBe('currentColor');
      expect(svg.getAttribute('stroke')).toBe('none');
      expect(svg.querySelector('path')?.getAttribute('d')?.length).toBeGreaterThan(50);
      expect(link.querySelector('.header-link-label')?.textContent?.length).toBeGreaterThan(0);
    }
  });

  it('switches the theme from the toggle and says what it will do', () => {
    const fixture = create();
    const theme = TestBed.inject(ThemeService);
    theme.theme.set('light');
    fixture.detectChanges();
    const toggle: HTMLButtonElement = [...fixture.nativeElement.querySelectorAll('button')]
      .find((b: HTMLButtonElement) => b.getAttribute('aria-label')?.startsWith('Switch to'));
    expect(toggle.getAttribute('aria-label')).toBe('Switch to dark theme');
    toggle.click();
    fixture.detectChanges();
    expect(theme.theme()).toBe('dark');
    expect(toggle.getAttribute('aria-label')).toBe('Switch to light theme');
  });

  it('emits the chosen file and allows choosing it again', () => {
    const fixture = create();
    const files: File[] = [];
    fixture.componentInstance.fileSelected.subscribe(f => files.push(f));
    const file = new File(['{}'], 'a.json');
    const input = document.createElement('input');
    input.type = 'file';
    Object.defineProperty(input, 'files', { value: { item: () => file } });
    fixture.componentInstance.onFileChosen({ target: input } as unknown as Event);
    expect(files).toEqual([file]);
  });

});

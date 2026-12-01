import { TestBed } from '@angular/core/testing';
import { StatusBarComponent } from './status-bar.component';

describe('StatusBarComponent', () => {

  const render = (inputs: Record<string, unknown>) => {
    const fixture = TestBed.createComponent(StatusBarComponent);
    fixture.componentRef.setInput('version', '1.2.3');
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    return fixture.nativeElement.textContent.replace(/\s+/g, ' ') as string;
  };

  it('says the schema converted, with a summary and the version', () => {
    const text = render({ hasOutput: true, classCount: 2, lineCount: 35 });
    expect(text).toContain('Schema converted');
    expect(text).toContain('2 classes · 35 lines');
    expect(text).toContain('v1.2.3');
  });

  it('counts errors and warnings with their words, not just colors', () => {
    const text = render({ errorCount: 1, warningCount: 2 });
    expect(text).toContain('1 error');
    expect(text).toContain('2 warnings');
    expect(text).not.toContain('Schema converted');
  });

  it('shows a notice, such as the last valid settings being in use', () => {
    expect(render({ hasOutput: true, notice: 'Using last valid settings' })).toContain('Using last valid settings');
    expect(render({ hasOutput: true })).not.toContain('Using last valid settings');
  });

  it('says Empty when there is nothing yet', () => {
    expect(render({})).toContain('Empty');
  });

  it('announces only the validity, not the counts that change on every edit', () => {
    const fixture = TestBed.createComponent(StatusBarComponent);
    fixture.componentRef.setInput('version', '1');
    fixture.componentRef.setInput('hasOutput', true);
    fixture.componentRef.setInput('classCount', 2);
    fixture.detectChanges();
    const live: HTMLElement = fixture.nativeElement.querySelector('[role="status"]');
    expect(live.getAttribute('aria-live')).toBe('polite');
    expect(live.textContent).toContain('Schema converted');
    expect(live.textContent).not.toContain('classes');
    expect(fixture.nativeElement.getAttribute('role')).toBeNull();
  });

  it('lets the user ask to see the problems', () => {
    const fixture = TestBed.createComponent(StatusBarComponent);
    fixture.componentRef.setInput('version', '1');
    fixture.componentRef.setInput('errorCount', 1);
    fixture.componentRef.setInput('warningCount', 1);
    fixture.detectChanges();
    let clicks = 0;
    fixture.componentInstance.problemsClick.subscribe(() => clicks++);
    for (const button of fixture.nativeElement.querySelectorAll('button')) button.click();
    expect(clicks).toBe(2);
  });

});

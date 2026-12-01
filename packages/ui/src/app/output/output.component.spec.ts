import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { OutputComponent } from './output.component';
import { analyticsStub } from '../testing';

describe('OutputComponent', () => {

  const SCALA = 'case class Person (\n    name: String\n)\n';

  const create = (inputs: Record<string, unknown> = {}) => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [OutputComponent], providers: [analyticsStub()] });
    const fixture = TestBed.createComponent(OutputComponent);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    return fixture;
  };

  it('labels the pane with the file the download will be named after', () => {
    const fixture = create({ outputText: '/** doc */\n' + SCALA });
    expect(fixture.nativeElement.querySelector('.pane-label').textContent).toBe('Person.scala');
    expect(fixture.nativeElement.querySelector('.pane-meta').textContent).toContain('1 class');
  });

  it('falls back to Output.scala when there is no case class', () => {
    expect(create().componentInstance.fileName()).toBe('Output.scala');
    expect(create({ outputText: 'nothing here' }).componentInstance.fileName()).toBe('Output.scala');
  });

  it('shows what to expect, and disables the actions, when there is no output', () => {
    const fixture = create();
    expect(fixture.nativeElement.textContent).toContain('The Scala case classes appear here.');
    const buttons: HTMLButtonElement[] = [...fixture.nativeElement.querySelectorAll('.pane-actions button')];
    expect(buttons.every(b => b.disabled)).toBe(true);
  });

  it('lists problems inline, with a word for each kind and a way to jump to the line', () => {
    const fixture = create({
      errors: [{ title: 'Reference not found', description: 'Add it.', line: 12 }],
      warnings: [{ title: 'Heads up', description: 'Careful.' }]
    });
    const problems = fixture.nativeElement.querySelectorAll('.problem');
    expect(problems).toHaveLength(2);
    expect(problems[0].textContent).toContain('Error: Reference not found');
    expect(problems[1].textContent).toContain('Warning: Heads up');

    const lines: number[] = [];
    fixture.componentInstance.goToLine.subscribe(line => lines.push(line));
    const jump: HTMLButtonElement = problems[0].querySelector('button');
    expect(jump.textContent?.trim()).toBe('Go to line 12');
    jump.click();
    expect(lines).toEqual([12]);
    expect(problems[1].querySelector('button')).toBeNull();
  });

  it('renders message text as text, never as markup', () => {
    const fixture = create({ errors: [{ title: 'T', description: '<img src=x onerror=alert(1)>' }] });
    expect(fixture.nativeElement.querySelector('.problem img')).toBeNull();
    expect(fixture.nativeElement.querySelector('.problem').textContent).toContain('<img src=x');
  });

  it('says when it is showing the last valid output', () => {
    const fixture = create({ outputText: SCALA, stale: true, errors: [{ title: 'Invalid JSON', description: 'x' }] });
    expect(fixture.nativeElement.querySelector('.stale-note').textContent).toContain('last valid output');
    expect(fixture.nativeElement.querySelector('.code').classList).toContain('stale');
  });

  it('copies with tab indentation and confirms', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const fixture = create({ outputText: SCALA });
    await fixture.componentInstance.copy();
    fixture.detectChanges();
    expect(writeText).toHaveBeenCalledWith('case class Person (\n\tname: String\n)\n');
    expect(fixture.nativeElement.querySelector('.btn-primary').textContent).toContain('Copied');
    vi.advanceTimersByTime(2000);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.btn-primary').textContent).toContain('Copy');
    expect(fixture.nativeElement.querySelector('.btn-primary').textContent).not.toContain('Copied');
    vi.useRealTimers();
  });

  it('alerts when copying fails', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }, configurable: true });
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => undefined);
    await create({ outputText: 'x' }).componentInstance.copy();
    expect(alertSpy).toHaveBeenCalled();
    alertSpy.mockRestore();
  });

});

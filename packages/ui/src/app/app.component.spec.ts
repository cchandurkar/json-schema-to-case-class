import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Dialog } from '@angular/cdk/dialog';
import { vi } from 'vitest';
import { AppComponent } from './app.component';
import { analyticsStub } from './testing';

describe('AppComponent', () => {

  beforeEach(() => localStorage.clear());

  const setup = () => {
    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideHttpClient(), analyticsStub()]
    });
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    return { fixture, app: fixture.componentInstance };
  };

  const settle = async (fixture: ReturnType<typeof setup>['fixture'], assertion: () => void) => {
    await vi.waitFor(() => {
      TestBed.tick();
      fixture.detectChanges();
      assertion();
    });
  };

  const schema = (title: string, extra: object = {}) =>
    JSON.stringify({ title, type: 'object', properties: { a: { type: 'string' } }, ...extra });

  it('has exactly one h1, with the settings groups as h2s beneath it', () => {
    const { fixture } = setup();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('h1')).toHaveLength(1);
    expect([...el.querySelectorAll('h2')].map(h => h.textContent?.trim())).toEqual(['Output style', 'Parsing', 'Naming']);
  });

  it('converts the default example on start', async () => {
    const { fixture, app } = setup();
    await settle(fixture, () => expect(app.outputText()).toContain('case class Product'));
    expect(app.errors()).toEqual([]);
    expect(app.stale()).toBe(false);
  });

  it('re-converts when the schema or the options change', async () => {
    const { fixture, app } = setup();
    app.inputText.set(schema('Person'));
    await settle(fixture, () => expect(app.outputText()).toContain('case class Person'));
    expect(app.outputText()).toContain('Option[String]');
    app.config.update(config => ({ ...config, optionSetting: 'noOptions' }));
    await settle(fixture, () => expect(app.outputText()).not.toContain('Option['));
  });

  it('keeps the result of the latest edit when edits overlap', async () => {
    const { fixture, app } = setup();
    app.inputText.set(schema('First'));
    TestBed.tick();
    app.inputText.set(schema('Second'));
    await settle(fixture, () => expect(app.outputText()).toContain('case class Second'));
    expect(app.outputText()).not.toContain('First');
  });

  it('keeps the last valid output, marked stale, while the schema has a problem', async () => {
    const { fixture, app } = setup();
    app.inputText.set(schema('Person'));
    await settle(fixture, () => expect(app.outputText()).toContain('case class Person'));
    app.inputText.set('{ not json');
    await settle(fixture, () => expect(app.errors()[0]?.title).toBe('Invalid JSON'));
    expect(app.outputText()).toContain('case class Person');
    expect(app.stale()).toBe(true);
    app.inputText.set(schema('Fixed'));
    await settle(fixture, () => expect(app.outputText()).toContain('case class Fixed'));
    expect(app.stale()).toBe(false);
  });

  it('marks the problem line in the editor gutter', async () => {
    const { fixture, app } = setup();
    app.inputText.set('{\n  "title": "A",\n  "properties": { "b": { "$ref": "#/definitions/nope" } }\n}');
    await settle(fixture, () => expect(app.errors()[0]?.title).toBe('Reference not found'));
    expect(app.errors()[0].line).toBe(3);
    expect(app['errorRow']()).toBe(2);
    expect(app['annotations']()).toEqual([expect.objectContaining({ row: 2, type: 'error' })]);
  });

  it('tells the Output tab about problems, since that is where they are listed', async () => {
    const { fixture, app } = setup();
    expect(app['tabs']().map(t => t.label)).toEqual(['Input', 'Output', 'Settings']);
    app.inputText.set('{');
    await settle(fixture, () => expect(app.errors()).toHaveLength(1));
    expect(app['tabs']().map(t => t.label)).toEqual(['Input', 'Output · 1 error', 'Settings']);
  });

  it('jumps to the first problem line from the status bar', async () => {
    const { fixture, app } = setup();
    app.inputText.set('{\n  "title": "A",\n  "properties": { "b": { "$ref": "#/definitions/nope" } }\n}');
    await settle(fixture, () => expect(app.errors()).toHaveLength(1));
    const jump = vi.spyOn(app, 'goToLine').mockImplementation(() => undefined);
    app.showProblems();
    expect(jump).toHaveBeenCalledWith(3);
  });

  it('clears the output when the editor is cleared', async () => {
    const { fixture, app } = setup();
    await settle(fixture, () => expect(app.outputText()).not.toBe(''));
    app.clearEditor();
    await settle(fixture, () => expect(app.outputText()).toBe(''));
    expect(app.inputText()).toBe('');
  });

  it('remembers the options between visits', async () => {
    const { fixture, app } = setup();
    app.config.update(config => ({ ...config, maxDepth: 3 }));
    await settle(fixture, () => expect(JSON.parse(localStorage.getItem('ccg.config') ?? '{}').maxDepth).toBe(3));
  });

  it('imports a schema file, pretty-printing it', async () => {
    const { fixture, app } = setup();
    await app.importFile(new File([schema('FromFile')], 'schema.json'));
    expect(app.inputText()).toContain('\n  "title": "FromFile"');
    await settle(fixture, () => expect(app.outputText()).toContain('case class FromFile'));
  });

  it('rejects a file that is not JSON and keeps the current schema', async () => {
    const { app } = setup();
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => undefined);
    const before = app.inputText();
    await app.importFile(new File(['nope'], 'schema.json'));
    expect(alertSpy).toHaveBeenCalled();
    expect(app.inputText()).toBe(before);
    alertSpy.mockRestore();
  });

  it('opens the import dialog and loads the result', () => {
    const { app } = setup();
    const closed = { subscribe: (cb: (json: string) => void) => cb('{"title":"Imported"}') };
    vi.spyOn(TestBed.inject(Dialog), 'open').mockReturnValue({ closed } as never);
    app.openImportDialog();
    expect(app.inputText()).toBe('{"title":"Imported"}');
  });

  it('shows the status of the schema along the bottom', async () => {
    const { fixture, app } = setup();
    await settle(fixture, () => expect(fixture.nativeElement.querySelector('app-status-bar').textContent).toContain('Schema converted'));
    app.inputText.set('{');
    await settle(fixture, () => expect(fixture.nativeElement.querySelector('app-status-bar').textContent).toContain('1 error'));
  });

});

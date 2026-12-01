import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { InputComponent } from './input.component';
import { EXAMPLES, stringifySchema } from '../examples/examples';

@Component({
  imports: [InputComponent],
  template: '<app-input [(text)]="text" [(isSettingsVisible)]="settingsVisible" (fileDropped)="dropped.push($event)" />'
})
class HostComponent {
  text = signal('{}');
  settingsVisible = signal(true);
  dropped: File[] = [];
}

describe('InputComponent', () => {

  const create = () => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const input = fixture.debugElement.children[0].componentInstance as InputComponent;
    return { fixture, host: fixture.componentInstance, input };
  };

  it('labels the pane like the file it holds', () => {
    expect(create().fixture.nativeElement.querySelector('.pane-label').textContent).toBe('schema.json');
  });

  it('loads the chosen example into the editor text', () => {
    const { host, input } = create();
    input.selectExample(0);
    expect(JSON.parse(host.text())).toEqual(EXAMPLES[0].schema);
  });

  it('marks an example as current only while the text still matches it', () => {
    const { fixture, host, input } = create();
    input['selectExample'](2);
    fixture.detectChanges();
    expect(input['activeExample']()).toBe(2);
    host.text.set(host.text() + ' ');
    fixture.detectChanges();
    expect(input['activeExample']()).toBe(-1);
    host.text.set(stringifySchema(EXAMPLES[4].schema, 4));
    fixture.detectChanges();
    expect(input['activeExample']()).toBe(4);
  });

  it('re-indents valid JSON', () => {
    const { fixture, host, input } = create();
    host.text.set('{"a":1}');
    fixture.detectChanges();
    input.formatJson(2);
    expect(host.text()).toBe('{\n  "a": 1\n}');
    input.formatJson(0);
    expect(host.text()).toBe('{"a":1}');
  });

  it('leaves invalid JSON untouched', () => {
    const { fixture, host, input } = create();
    host.text.set('{ nope');
    fixture.detectChanges();
    expect(() => input.formatJson(2)).not.toThrow();
    expect(host.text()).toBe('{ nope');
  });

  it('emits dropped files, tracks the drag state and tells the user what to do', () => {
    const { fixture, host, input } = create();
    const file = new File(['{}'], 'a.json');
    input.onDragOver({ preventDefault: () => undefined } as DragEvent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.drop-hint').textContent).toContain('Drop a .json file');
    input.onDrop({ preventDefault: () => undefined, dataTransfer: { files: { item: () => file } } } as unknown as DragEvent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.drop-hint')).toBeNull();
    expect(host.dropped).toEqual([file]);
  });

  it('shows the settings button only while settings are hidden', () => {
    const { fixture, host } = create();
    expect(fixture.nativeElement.querySelector('[aria-label="Show settings"]')).toBeNull();
    host.settingsVisible.set(false);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('[aria-label="Show settings"]').click();
    expect(host.settingsVisible()).toBe(true);
  });

  it('shows the first problem above the editor, with a way to jump to it', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [InputComponent] });
    const fixture = TestBed.createComponent(InputComponent);
    fixture.componentRef.setInput('text', '{}');
    expect(fixture.nativeElement.querySelector('.problem-strip')).toBeNull();
    fixture.componentRef.setInput('problemSummary', { title: 'Invalid JSON', description: 'Check around line 3.', line: 3 });
    fixture.detectChanges();
    TestBed.tick();
    const strip: HTMLElement = fixture.nativeElement.querySelector('.problem-strip');
    expect(strip.textContent).toContain('Invalid JSON.');
    const jump = vi.spyOn(fixture.componentInstance, 'goToLine');
    strip.querySelector('button')!.click();
    expect(jump).toHaveBeenCalledWith(3);
  });

  it('gives the editor a name and lets the keyboard leave it', () => {
    const { fixture, input } = create();
    expect(fixture.nativeElement.querySelector('[role="group"][aria-label^="Schema editor"]')).not.toBeNull();
    expect(input['editorOptions'].enableKeyboardAccessibility).toBe(true);
  });

  it('names the format buttons for assistive tech and with a custom tooltip, not the browser\'s title bubble', () => {
    const { fixture } = create();
    for (const name of ['Indent JSON', 'Minify JSON']) {
      const button: HTMLElement = fixture.nativeElement.querySelector(`[aria-label="${name}"]`);
      expect(button, name).not.toBeNull();
      expect(button.hasAttribute('title'), name).toBe(false);
    }
  });

});

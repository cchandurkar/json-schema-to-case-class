import { Component, signal } from '@angular/core';
import { vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { AceEditorComponent, type EditorAnnotation } from './ace-editor.component';

@Component({
  imports: [AceEditorComponent],
  template: `<ace-editor [(text)]="text" [readOnly]="readOnly()" [options]="{ tabSize: 3 }"
                         [annotations]="annotations()" [errorRow]="errorRow()" [flashChanges]="true" />`
})
class HostComponent {
  text = signal('{"a": 1}');
  readOnly = signal(false);
  annotations = signal<EditorAnnotation[]>([]);
  errorRow = signal<number | null>(null);
}

describe('AceEditorComponent', () => {

  const setup = () => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    TestBed.tick();
    const ace = fixture.debugElement.children[0].componentInstance as AceEditorComponent;
    return { fixture, host: fixture.componentInstance, ace };
  };

  const update = (fixture: ReturnType<typeof setup>['fixture']) => {
    fixture.detectChanges();
    TestBed.tick();
  };

  it('shows the bound text and applies the initial options', () => {
    const { ace } = setup();
    expect(ace.getEditor()?.getValue()).toBe('{"a": 1}');
    expect(ace.getEditor()?.getOption('tabSize')).toBe(3);
  });

  it('pushes external text changes into the editor', () => {
    const { fixture, host, ace } = setup();
    host.text.set('{"b": 2}');
    update(fixture);
    expect(ace.getEditor()?.getValue()).toBe('{"b": 2}');
  });

  it('propagates user edits to the bound text', () => {
    const { host, ace } = setup();
    ace.getEditor()?.setValue('{"c": 3}', -1);
    expect(host.text()).toBe('{"c": 3}');
  });

  it('follows the read-only input', () => {
    const { fixture, host, ace } = setup();
    host.readOnly.set(true);
    update(fixture);
    expect(ace.getEditor()?.getReadOnly()).toBe(true);
  });

  it('shows annotations in the gutter and marks the error row', () => {
    const { fixture, host, ace } = setup();
    host.text.set('a\nb\nc');
    host.annotations.set([{ row: 1, type: 'error', text: 'Boom' }]);
    host.errorRow.set(1);
    update(fixture);
    expect(ace.getEditor()?.session.getAnnotations()).toEqual([expect.objectContaining({ row: 1, type: 'error', text: 'Boom' })]);
    const markers = Object.values(ace.getEditor()!.session.getMarkers(false)) as { clazz: string }[];
    expect(markers.some(m => m.clazz === 'ace_error-line')).toBe(true);
    host.errorRow.set(null);
    update(fixture);
    const after = Object.values(ace.getEditor()!.session.getMarkers(false)) as { clazz: string }[];
    expect(after.some(m => m.clazz === 'ace_error-line')).toBe(false);
  });

  it('washes the lines an external update changed, then lets go', () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    const { fixture, host, ace } = setup();
    host.text.set('a\nb\nc\nd\ne');
    update(fixture);
    host.text.set('a\nb\nCHANGED\nd\ne');
    update(fixture);
    const flashes = () => (Object.values(ace.getEditor()!.session.getMarkers(false)) as { clazz: string }[]).filter(m => m.clazz === 'ace-flash');
    expect(flashes()).toHaveLength(1);
    vi.advanceTimersByTime(1500);
    expect(flashes()).toHaveLength(0);
    vi.useRealTimers();
  });

  it('remembers a line requested before the editor exists and goes there once it does', () => {
    TestBed.configureTestingModule({ imports: [AceEditorComponent] });
    const bare = TestBed.createComponent(AceEditorComponent);
    bare.componentRef.setInput('text', 'a\nb\nc\nd');
    // Asked before the first render, as happens when another tab is still being shown.
    bare.componentInstance.goToLine(4);
    expect(bare.componentInstance.getEditor()).toBeNull();
    bare.detectChanges();
    TestBed.tick();
    expect(bare.componentInstance.getEditor()?.getCursorPosition().row).toBe(3);
  });

  it('keeps the reader\'s scroll position when an in-place edit arrives', () => {
    const { fixture, host, ace } = setup();
    const long = Array.from({ length: 200 }, (_, i) => `line ${i}`).join('\n');
    host.text.set(long);
    update(fixture);
    const session = ace.getEditor()!.session;
    session.setScrollTop(400);
    host.text.set(long.replace('line 150', 'LINE 150'));
    update(fixture);
    expect(session.getScrollTop()).toBe(400);
  });

  it('is named for assistive technology', () => {
    const { fixture } = setup();
    expect(fixture.nativeElement.querySelector('[role="group"]').getAttribute('aria-label')).toContain('Escape');
  });

  it('moves the cursor to a one-based line', () => {
    const { fixture, host, ace } = setup();
    host.text.set('a\nb\nc');
    update(fixture);
    ace.goToLine(3);
    expect(ace.getEditor()?.getCursorPosition().row).toBe(2);
  });

});

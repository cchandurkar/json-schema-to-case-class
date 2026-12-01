import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import type { IConfig } from 'json-schema-to-case-class';
import { SettingsComponent } from './settings.component';
import { DEFAULT_CONFIG, NO_CHANGE_CASE } from './default-config';
import { analyticsStub } from '../testing';

describe('SettingsComponent', () => {

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    TestBed.configureTestingModule({ imports: [SettingsComponent], providers: [analyticsStub()] });
  });

  afterEach(() => vi.useRealTimers());

  const create = (config?: IConfig) => {
    const fixture = TestBed.createComponent(SettingsComponent);
    if (config) fixture.componentRef.setInput('config', config);
    fixture.detectChanges();
    const emitted: IConfig[] = [];
    fixture.componentInstance.configChange.subscribe(c => emitted.push(c));
    return { fixture, component: fixture.componentInstance, emitted };
  };

  it('starts from the default configuration', () => {
    expect(create().component.form.getRawValue()).toMatchObject({
      maxDepth: 0,
      optionSetting: 'useOptions',
      classNameTextCase: DEFAULT_CONFIG.classNameTextCase,
      classParamsTextCase: NO_CHANGE_CASE
    });
  });

  it('starts from the options it is given, without emitting', () => {
    const { component, emitted } = create({ ...DEFAULT_CONFIG, maxDepth: 5, optionSetting: 'noOptions', topLevelCaseClassName: 'Thing' });
    vi.advanceTimersByTime(300);
    expect(component.form.getRawValue()).toMatchObject({ maxDepth: 5, optionSetting: 'noOptions', topLevelCaseClassName: 'Thing' });
    expect(emitted).toEqual([]);
  });

  it('offers the text cases of the library plus "No change"', () => {
    const values = create().component.textCases.map(c => c.value);
    expect(values).toContain('pascalCase');
    expect(values).toContain('snakeCase');
    expect(values.at(-1)).toBe(NO_CHANGE_CASE);
  });

  it('emits the configuration once, after changes settle', () => {
    const { component, emitted } = create();
    component.form.patchValue({ optionSetting: 'noOptions' });
    component.form.patchValue({ generateComments: false });
    expect(emitted).toEqual([]);
    vi.advanceTimersByTime(300);
    expect(emitted).toHaveLength(1);
    expect(emitted[0]).toMatchObject({ optionSetting: 'noOptions', generateComments: false });
  });

  it('maps empty text fields to library defaults', () => {
    const { component, emitted } = create();
    component.form.patchValue({ defaultGenericType: '', topLevelCaseClassName: '' });
    vi.advanceTimersByTime(300);
    expect(emitted[0].defaultGenericType).toBeNull();
    expect(emitted[0].topLevelCaseClassName).toBeNull();
  });

  it('does not emit while the form is invalid, and announces why', () => {
    const { fixture, component, emitted } = create();
    component.form.patchValue({ maxDepth: -1 });
    vi.advanceTimersByTime(300);
    fixture.detectChanges();
    expect(component.form.valid).toBe(false);
    expect(emitted).toEqual([]);
    const error: HTMLElement = fixture.nativeElement.querySelector('#maxDepthError');
    expect(error.textContent).toContain('Depth must be 0 or more');
    expect(error.getAttribute('role')).toBe('alert');
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#maxDepth');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toContain('maxDepthError');
  });

  it('reports when it holds an invalid value, so the app can say the last valid options are in use', () => {
    const { component } = create();
    const states: boolean[] = [];
    component.invalidChange.subscribe(v => states.push(v));
    component.form.patchValue({ maxDepth: -2 });
    component.form.patchValue({ maxDepth: 3 });
    expect(states).toEqual([true, false]);
  });

  it('clamps an invalid or empty depth when the field is left', () => {
    const { component } = create();
    component.form.patchValue({ maxDepth: -4 });
    component.clampDepth();
    expect(component.form.controls.maxDepth.value).toBe(0);
    component.form.patchValue({ maxDepth: null });
    component.clampDepth();
    expect(component.form.controls.maxDepth.value).toBe(0);
    component.form.patchValue({ maxDepth: 2 });
    component.clampDepth();
    expect(component.form.controls.maxDepth.value).toBe(2);
  });

  it('shows the effect of a depth of 0 instead of explaining it', () => {
    const { fixture, component } = create();
    expect(fixture.nativeElement.querySelector('.affix').textContent).toContain('no limit');
    component.form.patchValue({ maxDepth: 2 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.affix')).toBeNull();
  });

  it('keeps descriptions and option names out of the sidebar, behind a help button per setting', () => {
    const { fixture } = create();
    const text: string = fixture.nativeElement.textContent;
    for (const key of ['generateComments', 'generateEnumerations', 'parseRefs', 'optionSetting', 'defaultGenericType']) {
      expect(text, key).not.toContain(key);
    }
    expect(fixture.nativeElement.querySelectorAll('.hint')).toHaveLength(0);
    const helps = [...fixture.nativeElement.querySelectorAll('.help-btn')] as HTMLButtonElement[];
    expect(helps).toHaveLength(10);
    expect(helps.map(h => h.getAttribute('aria-label'))).toContain('About Nested depth');
  });

  it('has no duplicate ids, so every label reaches its control', () => {
    const { fixture } = create();
    const ids = [...fixture.nativeElement.querySelectorAll('[id]')].map((e: Element) => e.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('describes every control through its help text, for screen readers', () => {
    const { fixture } = create();
    const controls: HTMLElement[] = [...fixture.nativeElement.querySelectorAll('input.switch, input.input, select.select, .segmented')];
    expect(controls).toHaveLength(10);
    for (const control of controls) {
      const ids = (control.getAttribute('aria-describedby') ?? '').split(' ');
      expect(ids[0], control.id || control.className).toMatch(/^help-/);
      expect(fixture.nativeElement.querySelector('#' + ids[0])?.textContent.length).toBeGreaterThan(10);
    }
  });

  it('shows the current naming choices on the Naming header while it is collapsed', () => {
    const { fixture, component } = create();
    const naming: HTMLButtonElement = fixture.nativeElement.querySelector('button[aria-controls="group-naming"]');
    expect(naming.querySelector('.group-summary')).toBeNull();
    naming.click();
    fixture.detectChanges();
    expect(naming.querySelector('.group-summary')?.textContent).toContain('·');
    component.form.patchValue({ classNameTextCase: 'snakeCase', classParamsTextCase: 'camelCase' });
    fixture.detectChanges();
    expect(naming.querySelector('.group-summary')?.textContent?.replace(/\s+/g, '')).toBe('snake_case·camelCase');
  });

  it('keeps the group bodies in the DOM so aria-controls always resolves, and remembers which are open', () => {
    const { fixture } = create();
    const naming: HTMLButtonElement = fixture.nativeElement.querySelector('button[aria-controls="group-naming"]');
    naming.click();
    fixture.detectChanges();
    expect(naming.getAttribute('aria-expanded')).toBe('false');
    const body: HTMLElement = fixture.nativeElement.querySelector('#group-naming');
    expect(body.hidden).toBe(true);
    expect(JSON.parse(localStorage.getItem('ccg.groups') ?? '[]')).not.toContain('naming');
    naming.click();
    fixture.detectChanges();
    expect(body.hidden).toBe(false);
  });

  it('resets to the defaults, and only offers it once something changed', () => {
    const { fixture, component, emitted } = create();
    const reset = () => [...fixture.nativeElement.querySelectorAll('.pane-head .btn')].find((b: HTMLButtonElement) => b.textContent?.trim() === 'Reset') as HTMLButtonElement;
    expect(reset().disabled).toBe(true);
    component.form.patchValue({ optionSetting: 'noOptions', maxDepth: 4 });
    fixture.detectChanges();
    expect(reset().disabled).toBe(false);
    reset().click();
    fixture.detectChanges();
    vi.advanceTimersByTime(300);
    expect(component.form.getRawValue()).toMatchObject({ optionSetting: 'useOptions', maxDepth: 0 });
    expect(reset().disabled).toBe(true);
    expect(emitted.at(-1)).toMatchObject({ optionSetting: 'useOptions', maxDepth: 0 });
  });

  it('uses switches and a segmented control with a legend, not unlabeled checkboxes', () => {
    const { fixture } = create();
    const switches = fixture.nativeElement.querySelectorAll('input[role="switch"]');
    expect(switches.length).toBe(4);
    for (const control of switches) {
      expect(fixture.nativeElement.querySelector(`label[for="${control.id}"]`), control.id).not.toBeNull();
    }
    expect(fixture.nativeElement.querySelectorAll('.segmented input[type="radio"]')).toHaveLength(3);
    expect(fixture.nativeElement.querySelector('fieldset legend').textContent).toContain('Wrap in Option');
  });

  it('as a pane of its own (compact): no pane header, a way back to the output, reset at the bottom', () => {
    const { fixture, component } = create();
    fixture.componentRef.setInput('compact', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pane-head')).toBeNull();
    let shown = 0;
    component.viewOutput.subscribe(() => shown++);
    const actions: HTMLButtonElement[] = [...fixture.nativeElement.querySelectorAll('.compact-actions .btn')];
    expect(actions.map(b => b.textContent?.trim())).toEqual(['Reset', 'View output']);
    actions[1].click();
    expect(shown).toBe(1);
  });

});

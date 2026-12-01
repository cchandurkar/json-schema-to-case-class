import { ChangeDetectionStrategy, Component, Injector, afterNextRender, computed, effect, inject, signal, viewChild } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Dialog } from '@angular/cdk/dialog';
import { SplitAreaComponent, SplitComponent } from 'angular-split';
import { map, scan, switchMap } from 'rxjs';
import type { IConfig } from 'json-schema-to-case-class';

import type { EditorAnnotation } from './_common/ace-editor/ace-editor.component';
import { countClasses, countLines } from './_common/output-stats';
import { AnalyticsService } from './_services/analytics/analytics.service';
import { ConversionService, EMPTY_RESULT, type ConversionResult } from './_services/conversion/conversion.service';
import { PreferencesService } from './_services/preferences/preferences.service';
import { SeoService } from './seo.service';
import { DEFAULT_EXAMPLE, EXAMPLES, stringifySchema } from './examples/examples';
import { HeaderComponent } from './header/header.component';
import { ImportUrlDialogComponent } from './import-url-dialog/import-url-dialog.component';
import { InputComponent } from './input/input.component';
import { OutputComponent } from './output/output.component';
import { DEFAULT_CONFIG } from './settings/default-config';
import { SettingsComponent } from './settings/settings.component';
import { StatusBarComponent } from './status-bar/status-bar.component';
import pkgInfo from '../../package.json';

type PaneId = 'input' | 'output' | 'settings';

/** What the output pane shows: the latest result, or the last good output while the schema has a problem. */
interface OutputState extends ConversionResult {
  stale: boolean;
}

const EMPTY_STATE: OutputState = { ...EMPTY_RESULT, stale: false };

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SplitComponent,
    SplitAreaComponent,
    HeaderComponent,
    InputComponent,
    OutputComponent,
    SettingsComponent,
    StatusBarComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {

  private analytics = inject(AnalyticsService);
  private conversion = inject(ConversionService);
  private preferences = inject(PreferencesService);
  private dialog = inject(Dialog);
  private injector = inject(Injector);

  protected readonly version = pkgInfo.version;

  readonly inputText = signal(stringifySchema(EXAMPLES[DEFAULT_EXAMPLE].schema));
  readonly config = signal<IConfig>(this.preferences.loadConfig(DEFAULT_CONFIG));
  readonly isSettingsVisible = signal(true);
  /** The settings form holds an invalid value, so the last valid options are in use. */
  protected readonly settingsInvalid = signal(false);

  /** Below this width the panes are shown one at a time. */
  protected readonly isCompact = toSignal(
    inject(BreakpointObserver).observe('(max-width: 860px)').pipe(map(state => state.matches)),
    { initialValue: false }
  );
  protected readonly view = signal<PaneId>('input');

  private inputPane = viewChild(InputComponent);

  /**
   * Re-converts whenever the schema or the options change. `switchMap` drops the result of a
   * conversion that was overtaken by a newer one. While the schema has a problem, the last valid
   * output stays on screen (marked stale) instead of vanishing.
   */
  private readonly state = toSignal(
    toObservable(computed(() => ({ text: this.inputText(), config: this.config() }))).pipe(
      switchMap(({ text, config }) => this.conversion.convert(text, config)),
      scan((previous: OutputState, result): OutputState => {
        const keepPrevious = result.output === '' && result.errors.length > 0 && previous.output !== '';
        return { ...result, output: keepPrevious ? previous.output : result.output, stale: keepPrevious };
      }, EMPTY_STATE)
    ),
    { initialValue: EMPTY_STATE }
  );

  readonly outputText = computed(() => this.state().output);
  readonly errors = computed(() => this.state().errors);
  readonly warnings = computed(() => this.state().warnings);
  readonly stale = computed(() => this.state().stale);
  readonly classCount = computed(() => countClasses(this.outputText()));
  readonly lineCount = computed(() => countLines(this.outputText()));

  /** Gutter markers for the problems that point at a schema line. */
  protected readonly annotations = computed<EditorAnnotation[]>(() => [
    ...this.errors().map(message => ({ message, type: 'error' as const })),
    ...this.warnings().map(message => ({ message, type: 'warning' as const }))
  ].flatMap(({ message, type }) =>
    message.line ? [{ row: message.line - 1, type, text: `${message.title}: ${message.description}` }] : []
  ));

  protected readonly errorRow = computed(() => {
    const line = this.errors().find(error => error.line)?.line;
    return line ? line - 1 : null;
  });

  /** Compact tabs. The Output tab says when there is something wrong, since the problems live there. */
  protected readonly tabs = computed<readonly { id: PaneId, label: string }[]>(() => {
    const count = this.errors().length;
    return [
      { id: 'input', label: 'Input' },
      { id: 'output', label: count > 0 ? `Output · ${count} ${count === 1 ? 'error' : 'errors'}` : 'Output' },
      { id: 'settings', label: 'Settings' }
    ];
  });

  /** The first problem, shown above the input editor when panes are shown one at a time. */
  protected readonly firstProblem = computed(() => this.errors()[0] ?? null);

  constructor() {
    inject(SeoService).generateTags();
    effect(() => this.preferences.saveConfig(this.config()));
  }

  clearEditor(): void {
    this.inputText.set('');
    this.analytics.logEvent('Action.ClearEditor');
  }

  openImportDialog(): void {
    this.dialog
      .open<string>(ImportUrlDialogComponent, { autoFocus: 'first-tabbable', ariaLabel: 'Import a schema from a URL' })
      .closed
      .subscribe(json => {
        if (json) {
          this.inputText.set(json);
          this.analytics.logEvent('Action.ImportFromURL');
        }
      });
  }

  async importFile(file: File): Promise<void> {
    try {
      this.inputText.set(stringifySchema(JSON.parse(await file.text())));
      this.analytics.logEvent('Action.ImportFromFile');
    } catch {
      alert('Could not upload file.');
    }
  }

  /** The status bar's problem count was clicked: show where the problems are. */
  showProblems(): void {
    if (this.isCompact()) {
      this.view.set('output');
    } else {
      const line = this.errors().find(error => error.line)?.line;
      if (line) this.goToLine(line);
    }
  }

  /** Jumps to a problem in the schema editor, switching to it first when panes are shown one at a time. */
  goToLine(line: number): void {
    this.view.set('input');
    afterNextRender(() => this.inputPane()?.goToLine(line), { injector: this.injector });
  }

}

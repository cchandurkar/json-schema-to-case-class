import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators, FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, filter, map, pairwise, startWith } from 'rxjs';
import SchemaConverter, { type IConfig } from 'json-schema-to-case-class';

import { HelpComponent } from '../_common/help/help.component';
import { ICONS } from '../_common/icons';
import { IconComponent } from '../_common/icon/icon.component';
import { AnalyticsService } from '../_services/analytics/analytics.service';
import { PreferencesService } from '../_services/preferences/preferences.service';
import { DEFAULT_CONFIG, NO_CHANGE_CASE } from './default-config';

export interface TextCaseOption {
  value: string;
  label: string;
}

type GroupId = 'output' | 'parsing' | 'naming';

const DEFAULT_OPEN_GROUPS: readonly GroupId[] = ['output', 'parsing', 'naming'];

/** What each setting does. Shown behind its (?) button and read out as the control's description. */
export const HELP = {
  optionSetting: [
    'Optional: only parameters the schema doesn\'t require.',
    'All: every parameter.',
    'None: no Option wrapping.'
  ],
  generateComments: ['Adds doc comments taken from the schema\'s descriptions.'],
  generateValidations: ['Adds assert(...) lines from minimum, maximum, pattern and similar keywords.'],
  generateEnumerations: ['Generates an Enumeration object for each enum.'],
  parseRefs: ['Follows $ref pointers, local and remote. Remote references are fetched over the network.'],
  maxDepth: ['How many levels of nested objects become their own class. 0 means no limit.'],
  defaultGenericType: ['The type used when one can\'t be inferred from the schema.'],
  classNameTextCase: ['How class names are cased.'],
  classParamsTextCase: ['How parameter names are cased. No change keeps the schema\'s property names.'],
  topLevelCaseClassName: ['The name of the top-level class. Used only when the schema has no title.']
} as const;

@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, IconComponent, HelpComponent],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent implements OnInit {

  private analytics = inject(AnalyticsService);
  private preferences = inject(PreferencesService);

  /** The options to start from (the form owns them afterwards). */
  readonly config = input<IConfig>(DEFAULT_CONFIG);
  /** Shown as a full pane of its own (compact layout): no pane header, and a way back to the output. */
  readonly compact = input(false);

  /** Emits the converter options whenever the (valid) form changes. */
  readonly configChange = output<IConfig>();
  /** Whether the form currently holds an invalid value, so the converter is using the last valid options. */
  readonly invalidChange = output<boolean>();
  readonly collapse = output<void>();
  readonly viewOutput = output<void>();

  protected readonly icons = ICONS;
  protected readonly help = HELP;

  protected readonly openGroups = signal<ReadonlySet<string>>(
    new Set(this.preferences.loadOpenGroups(DEFAULT_OPEN_GROUPS))
  );

  readonly textCases: TextCaseOption[] = [
    ...Object.entries(SchemaConverter.supportedTextCases).map(([key, transform]) => ({
      value: key,
      label: transform(key)
    })),
    { value: NO_CHANGE_CASE, label: 'No change' }
  ];

  readonly form = inject(NonNullableFormBuilder).group({
    maxDepth: new FormControl<number | null>(DEFAULT_CONFIG.maxDepth ?? 0, [Validators.required, Validators.min(0)]),
    optionSetting: [DEFAULT_CONFIG.optionSetting ?? 'useOptions'],
    parseRefs: [DEFAULT_CONFIG.parseRefs ?? true],
    generateComments: [DEFAULT_CONFIG.generateComments ?? true],
    generateValidations: [DEFAULT_CONFIG.generateValidations ?? true],
    generateEnumerations: [DEFAULT_CONFIG.generateEnumerations ?? true],
    defaultGenericType: [DEFAULT_CONFIG.defaultGenericType ?? ''],
    classNameTextCase: [DEFAULT_CONFIG.classNameTextCase ?? NO_CHANGE_CASE],
    classParamsTextCase: [DEFAULT_CONFIG.classParamsTextCase ?? NO_CHANGE_CASE],
    topLevelCaseClassName: [DEFAULT_CONFIG.topLevelCaseClassName ?? '']
  });

  private readonly defaults = this.form.getRawValue();
  private readonly value = signal(this.form.getRawValue());

  /** True when any option differs from the defaults. */
  protected readonly isModified = computed(() => JSON.stringify(this.value()) !== JSON.stringify(this.defaults));

  /** Naming shows its current values even while collapsed, so active transforms are never hidden. */
  protected readonly namingSummary = computed(() => {
    const label = (key: string) => this.textCases.find(textCase => textCase.value === key)?.label ?? key;
    return `${label(this.value().classNameTextCase)} · ${label(this.value().classParamsTextCase)}`;
  });

  constructor() {
    const destroyRef = inject(DestroyRef);

    this.form.valueChanges
      .pipe(
        debounceTime(300),
        filter(() => this.form.valid),
        takeUntilDestroyed(destroyRef)
      )
      .subscribe(() => this.configChange.emit(this.toConfig()));

    this.form.valueChanges
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe(() => this.value.set(this.form.getRawValue()));

    this.form.statusChanges
      .pipe(map(() => this.form.invalid), distinctUntilChanged(), takeUntilDestroyed(destroyRef))
      .subscribe(invalid => this.invalidChange.emit(invalid));

    // Report which option changed, not just that the form did.
    this.form.valueChanges
      .pipe(startWith(this.form.getRawValue()), pairwise(), takeUntilDestroyed(destroyRef))
      .subscribe(([previous, current]) => {
        for (const option of Object.keys(current) as (keyof typeof current)[]) {
          if (previous[option] !== current[option]) {
            this.analytics.logEvent('Action.SettingChanged', { option, value: String(current[option]) });
          }
        }
      });
  }

  ngOnInit(): void {
    const { maxDepth, defaultGenericType, topLevelCaseClassName, ...rest } = this.config();
    this.form.patchValue({
      ...Object.fromEntries(Object.entries(rest).filter(([, value]) => value !== undefined && value !== null)),
      maxDepth: maxDepth ?? 0,
      defaultGenericType: defaultGenericType ?? '',
      topLevelCaseClassName: topLevelCaseClassName ?? ''
    }, { emitEvent: false });
    this.value.set(this.form.getRawValue());
  }

  isOpen(group: GroupId): boolean {
    return this.openGroups().has(group);
  }

  toggle(group: GroupId): void {
    this.openGroups.update(open => {
      const next = new Set(open);
      if (!next.delete(group)) next.add(group);
      return next;
    });
    this.preferences.saveOpenGroups([...this.openGroups()]);
  }

  /** Back to the defaults. */
  reset(): void {
    this.form.reset(this.defaults);
    this.analytics.logEvent('Action.SettingsReset');
  }

  /** A depth the user left invalid or empty goes back to the nearest valid one. */
  clampDepth(): void {
    const depth = this.form.controls.maxDepth.value;
    if (depth === null || !Number.isFinite(depth) || depth < 0 || !Number.isInteger(depth)) {
      this.form.controls.maxDepth.setValue(depth === null || !Number.isFinite(depth) ? 0 : Math.max(0, Math.round(depth)));
    }
  }

  private toConfig(): IConfig {
    const { maxDepth, defaultGenericType, topLevelCaseClassName, ...rest } = this.form.getRawValue();
    return {
      ...rest,
      maxDepth: maxDepth ?? 0,
      // Empty values fall back to the library defaults.
      defaultGenericType: defaultGenericType || null,
      topLevelCaseClassName: topLevelCaseClassName || null
    };
  }

}

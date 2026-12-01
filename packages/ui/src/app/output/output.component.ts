import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

import { AceEditorComponent } from '../_common/ace-editor/ace-editor.component';
import { countClasses } from '../_common/output-stats';
import { copyToClipboard, downloadTextFile, indentWithTabs } from '../_common/browser-utils';
import { ICONS } from '../_common/icons';
import { IconComponent } from '../_common/icon/icon.component';
import { AnalyticsService } from '../_services/analytics/analytics.service';
import type { Message } from '../_services/conversion/conversion.service';

const DEFAULT_FILE_NAME = 'Output.scala';
const TOP_LEVEL_CLASS = /case\sclass\s(.*)\s\(/;
const COPIED_MS = 1800;

interface Problem {
  kind: 'error' | 'warning';
  message: Message;
}

@Component({
  selector: 'app-output',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AceEditorComponent, IconComponent],
  templateUrl: './output.component.html',
  styleUrls: ['./output.component.scss']
})
export class OutputComponent {

  private analytics = inject(AnalyticsService);
  private document = inject(DOCUMENT);

  readonly outputText = input('');
  readonly errors = input<readonly Message[]>([]);
  readonly warnings = input<readonly Message[]>([]);
  /** The text shown is the last valid output, kept while the schema has a problem. */
  readonly stale = input(false);

  /** Asks the app to move the schema editor to a one-based line. */
  readonly goToLine = output<number>();

  protected readonly icons = ICONS;
  protected readonly copied = signal(false);

  protected readonly editorOptions = {
    useWorker: false,
    highlightActiveLine: false,
    showFoldWidgets: false,
    tabSize: 4,
    enableKeyboardAccessibility: true
  };

  /** The download is named after the top-level case class. */
  readonly fileName = computed(() => {
    const match = this.outputText().match(TOP_LEVEL_CLASS);
    return match ? `${match[1]}.scala` : DEFAULT_FILE_NAME;
  });

  protected readonly classCount = computed(() => countClasses(this.outputText()));

  protected readonly problems = computed<Problem[]>(() => [
    ...this.errors().map(message => ({ kind: 'error' as const, message })),
    ...this.warnings().map(message => ({ kind: 'warning' as const, message }))
  ]);

  download(): void {
    downloadTextFile(this.document, this.fileName(), this.outputText());
  }

  async copy(): Promise<void> {
    if (await copyToClipboard(indentWithTabs(this.outputText()))) {
      this.analytics.logEvent('Action.CopyToClipboard');
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), COPIED_MS);
    } else {
      alert('Could not copy to clipboard. Please select and copy manually.');
    }
  }

}

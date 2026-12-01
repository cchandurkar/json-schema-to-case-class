import { ChangeDetectionStrategy, Component, computed, input, model, output, signal, viewChild } from '@angular/core';
import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';

import type { Message } from '../_services/conversion/conversion.service';
import { AceEditorComponent, type EditorAnnotation } from '../_common/ace-editor/ace-editor.component';
import { ICONS } from '../_common/icons';
import { IconComponent } from '../_common/icon/icon.component';
import { TooltipDirective } from '../_common/tooltip/tooltip.directive';
import { EXAMPLES, stringifySchema } from '../examples/examples';

const INDENT_SIZE = 4;

@Component({
  selector: 'app-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AceEditorComponent, CdkMenu, CdkMenuItem, CdkMenuTrigger, IconComponent, TooltipDirective],
  templateUrl: './input.component.html',
  styleUrls: ['./input.component.scss']
})
export class InputComponent {

  /** The schema text. Supports two-way binding. */
  readonly text = model.required<string>();
  /** Whether the settings pane is showing. Supports two-way binding. */
  readonly isSettingsVisible = model(true);
  /** Problems to mark in the editor gutter. */
  readonly annotations = input<readonly EditorAnnotation[]>([]);
  /** Zero-based row to mark as the location of an error. */
  readonly errorRow = input<number | null>(null);
  /** The first problem, shown above the editor when the output pane is not visible. */
  readonly problemSummary = input<Message | null>(null);
  /** A file was dropped on the editor. */
  readonly fileDropped = output<File>();

  protected readonly icons = ICONS;
  protected readonly examples = EXAMPLES;
  protected readonly isDragOver = signal(false);

  /** The example whose text is currently in the editor, if the text still matches one. */
  protected readonly activeExample = computed(() =>
    this.examples.findIndex(example => stringifySchema(example.schema, INDENT_SIZE) === this.text())
  );

  protected readonly editorOptions = {
    useWorker: false,
    wrap: false,
    tabSize: INDENT_SIZE,
    highlightActiveLine: false,
    indentedSoftWrap: false,
    // Without this, Tab types a tab character and the keyboard cannot leave the editor.
    enableKeyboardAccessibility: true
  };

  private editor = viewChild(AceEditorComponent);

  selectExample(index: number): void {
    this.text.set(stringifySchema(this.examples[index].schema, INDENT_SIZE));
  }

  /** Re-indents the schema. Does nothing while the text is not valid JSON. */
  formatJson(spaces: number): void {
    try {
      this.text.set(stringifySchema(JSON.parse(this.text()), spaces));
    } catch {
      // Invalid JSON is already reported in the output pane.
    }
  }

  /** Moves the cursor to a one-based line. */
  goToLine(line: number): void {
    this.editor()?.goToLine(line);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
    const file = event.dataTransfer?.files.item(0);
    if (file) {
      this.fileDropped.emit(file);
    }
  }

}

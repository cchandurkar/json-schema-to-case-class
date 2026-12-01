import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender,
  effect, inject, input, model, viewChild
} from '@angular/core';
import * as ace from 'ace-builds';
import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/mode-scala';
import 'ace-builds/src-noconflict/theme-textmate';

import { changedRows } from '../line-diff';

export interface EditorAnnotation {
  /** Zero-based row. */
  row: number;
  text: string;
  type: 'error' | 'warning' | 'info';
}

const FLASH_MS = 1300;

/**
 * Minimal Angular wrapper around Ace Editor.
 * Replaces `ng12-ace-editor`, which does not support modern Angular.
 * Colors come from the app's CSS variables (see styles.scss), so both themes share one palette.
 */
@Component({
  selector: 'ace-editor',
  template: '<div #host class="ace-host" role="group" [attr.aria-label]="label()"></div>',
  styles: [':host { display: block; } .ace-host { width: 100%; height: 100%; }'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AceEditorComponent {

  /** Editor content. Supports two-way binding. */
  readonly text = model<string>('');
  readonly mode = input<string>('json');
  readonly theme = input<string>('textmate');
  readonly options = input<Partial<ace.Ace.EditorOptions>>({});
  readonly readOnly = input<boolean>(false);
  /** Gutter markers, e.g. problems found in the text. */
  readonly annotations = input<readonly EditorAnnotation[]>([]);
  /** Zero-based row to mark as the location of an error. */
  readonly errorRow = input<number | null>(null);
  /** Briefly highlight the lines that an external text update changed. */
  readonly flashChanges = input<boolean>(false);
  /** Accessible name of the editor. */
  readonly label = input<string>('Editor. Press Escape, then Tab, to leave it.');

  private host = viewChild.required<ElementRef<HTMLElement>>('host');
  private editor: ace.Ace.Editor | null = null;
  private errorMarker: number | null = null;
  private flashTimers = new Set<ReturnType<typeof setTimeout>>();
  /** A line requested before the editor existed (e.g. from another tab); applied once it does. */
  private pendingLine: number | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);

    // Ace needs a real DOM element, so it is created after the first render.
    afterNextRender(() => {
      const element = this.host().nativeElement;
      const editor = ace.edit(element);
      editor.session.setMode(`ace/mode/${this.mode()}`);
      editor.setTheme(`ace/theme/${this.theme()}`);
      editor.setOptions(this.options());
      editor.setReadOnly(this.readOnly());
      editor.setValue(this.text(), -1);
      editor.session.setAnnotations(this.annotations().map(a => ({ ...a, column: 0 })));
      editor.on('change', () => {
        const value = editor.getValue();
        if (value !== this.text()) {
          this.text.set(value);
        }
      });
      this.editor = editor;
      this.syncErrorMarker(this.errorRow());
      if (this.pendingLine !== null) {
        this.goToLine(this.pendingLine);
        this.pendingLine = null;
      }
      // The first layout, and the web font arriving, can both happen after Ace measured itself,
      // which leaves the gutter short or misaligned. Measure again once they have.
      const remeasure = () => {
        editor.renderer.updateCharacterSize();
        editor.resize(true);
      };
      requestAnimationFrame(remeasure);
      const fonts = element.ownerDocument.fonts;
      if (fonts) {
        void fonts.ready.then(remeasure);
        fonts.addEventListener('loadingdone', remeasure);
        destroyRef.onDestroy(() => fonts.removeEventListener('loadingdone', remeasure));
      }

      // Ace does not notice container size changes (split panes, window resizes) by itself.
      if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(() => editor.resize());
        observer.observe(element);
        destroyRef.onDestroy(() => observer.disconnect());
      }
      destroyRef.onDestroy(() => {
        this.flashTimers.forEach(clearTimeout);
        editor.destroy();
        this.editor = null;
      });
    });

    // Push inputs into the editor. These run again whenever a signal they read changes.
    effect(() => {
      const text = this.text();
      const flash = this.flashChanges();
      if (this.editor && text !== this.editor.getValue()) {
        const previous = this.editor.getValue();
        // An in-place edit (flashChanges) keeps the reader's scroll position; a new document starts at the top.
        const scrollTop = this.editor.session.getScrollTop();
        this.editor.setValue(text, -1);
        if (flash) this.editor.session.setScrollTop(scrollTop);
        if (flash && !this.prefersReducedMotion()) {
          this.flashRows(changedRows(previous, text));
        }
      }
    });
    effect(() => {
      // Read every signal first: an optional call on a missing editor would skip them and stop tracking.
      const [mode, theme, options, readOnly] = [this.mode(), this.theme(), this.options(), this.readOnly()];
      if (this.editor) {
        this.editor.session.setMode(`ace/mode/${mode}`);
        this.editor.setTheme(`ace/theme/${theme}`);
        this.editor.setOptions(options);
        this.editor.setReadOnly(readOnly);
      }
    });
    effect(() => {
      const annotations = this.annotations().map(a => ({ ...a, column: 0 }));
      this.editor?.session.setAnnotations(annotations);
    });
    effect(() => {
      this.syncErrorMarker(this.errorRow());
    });
  }

  getEditor(): ace.Ace.Editor | null {
    return this.editor;
  }

  /** Moves the cursor to a one-based line and scrolls it into view. */
  goToLine(line: number): void {
    if (this.editor) {
      this.editor.focus();
      this.editor.gotoLine(line, 0, true);
    } else {
      this.pendingLine = line;
    }
  }

  /** Washes the given zero-based rows with the accent tint; the tint fades out on its own. */
  flashRows(rows: readonly number[]): void {
    const editor = this.editor;
    if (!editor) return;
    const { Range } = ace.require('ace/range');
    const markers = rows.map(row => editor.session.addMarker(new Range(row, 0, row, 1), 'ace-flash', 'fullLine'));
    if (markers.length > 0) {
      const timer = setTimeout(() => {
        markers.forEach(id => editor.session.removeMarker(id));
        this.flashTimers.delete(timer);
      }, FLASH_MS);
      this.flashTimers.add(timer);
    }
  }

  private syncErrorMarker(row: number | null): void {
    const editor = this.editor;
    if (!editor) return;
    if (this.errorMarker !== null) {
      editor.session.removeMarker(this.errorMarker);
      this.errorMarker = null;
    }
    if (row !== null) {
      const { Range } = ace.require('ace/range');
      this.errorMarker = editor.session.addMarker(new Range(row, 0, row, 1), 'ace_error-line', 'fullLine');
    }
  }

  private prefersReducedMotion(): boolean {
    return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

}

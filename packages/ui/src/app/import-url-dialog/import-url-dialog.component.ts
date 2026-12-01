import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { DialogRef } from '@angular/cdk/dialog';

import { ICONS } from '../_common/icons';
import { IconComponent } from '../_common/icon/icon.component';
import { ApiService } from '../_services/api/api.service';

const httpUrl = (control: AbstractControl<string>): ValidationErrors | null => {
  try {
    const { protocol } = new URL(control.value);
    return protocol === 'http:' || protocol === 'https:' ? null : { url: true };
  } catch {
    return control.value ? { url: true } : null;
  }
};

/** Asks for a URL and closes with the downloaded JSON, pretty-printed. */
@Component({
  selector: 'app-import-url-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, IconComponent],
  templateUrl: './import-url-dialog.component.html',
  styleUrls: ['./import-url-dialog.component.scss']
})
export class ImportUrlDialogComponent {

  private dialogRef = inject<DialogRef<string>>(DialogRef);
  private api = inject(ApiService);
  private destroyRef = inject(DestroyRef);

  readonly form = inject(NonNullableFormBuilder).group({
    url: ['', [Validators.required, httpUrl]]
  });

  get url() {
    return this.form.controls.url;
  }

  protected readonly icons = ICONS;
  readonly isImporting = signal(false);
  readonly error = signal<string | null>(null);

  import(): void {
    if (this.url.invalid || this.isImporting()) {
      this.url.markAsTouched();
      return;
    }
    this.isImporting.set(true);
    this.error.set(null);

    this.api.getJSONfromURL(this.url.value.trim())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => this.dialogRef.close(JSON.stringify(data, null, 2)),
        error: (err: Error) => {
          this.error.set(err.message);
          this.isImporting.set(false);
        }
      });
  }

  close(): void {
    this.dialogRef.close();
  }

}

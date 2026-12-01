import { TestBed } from '@angular/core/testing';
import { DialogRef } from '@angular/cdk/dialog';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ImportUrlDialogComponent } from './import-url-dialog.component';
import { ApiService } from '../_services/api/api.service';

describe('ImportUrlDialogComponent', () => {

  const setup = (api: Partial<ApiService>) => {
    const dialogRef = { close: vi.fn() };
    TestBed.configureTestingModule({
      imports: [ImportUrlDialogComponent],
      providers: [{ provide: DialogRef, useValue: dialogRef }, { provide: ApiService, useValue: api }]
    });
    const fixture = TestBed.createComponent(ImportUrlDialogComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance, dialogRef };
  };

  const submitButton = (fixture: ReturnType<typeof setup>['fixture']): HTMLButtonElement =>
    fixture.nativeElement.querySelector('button[type=submit]');

  it('requires a valid http(s) URL', () => {
    const { fixture, component } = setup({});
    expect(submitButton(fixture).disabled).toBe(true);
    for (const bad of ['', 'nope', 'ftp://example.com/a.json', 'javascript:alert(1)']) {
      component.url.setValue(bad);
      expect(component.url.valid, bad).toBe(false);
    }
    component.url.setValue('https://example.com/a.json');
    fixture.detectChanges();
    expect(component.url.valid).toBe(true);
    expect(submitButton(fixture).disabled).toBe(false);
  });

  it('closes with the pretty-printed JSON on submit', () => {
    const getJSONfromURL = vi.fn().mockReturnValue(of({ title: 'A' }));
    const { fixture, dialogRef } = setup({ getJSONfromURL });
    fixture.componentInstance.url.setValue(' https://example.com/a.json ');
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    expect(getJSONfromURL).toHaveBeenCalledWith('https://example.com/a.json');
    expect(dialogRef.close).toHaveBeenCalledWith('{\n  "title": "A"\n}');
  });

  it('shows the failure and lets the user retry', () => {
    const { fixture, component, dialogRef } = setup({ getJSONfromURL: () => throwError(() => new Error('Http failure')) });
    component.url.setValue('https://example.com/a.json');
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(dialogRef.close).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.dialog-error').textContent).toContain('Http failure');
    expect(component.isImporting()).toBe(false);
  });

  it('closes without a result', () => {
    const { component, dialogRef } = setup({});
    component.close();
    expect(dialogRef.close).toHaveBeenCalledWith();
  });

});

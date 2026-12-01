import { TestBed } from '@angular/core/testing';
import { PreferencesService } from './preferences.service';
import { DEFAULT_CONFIG } from '../../settings/default-config';

describe('PreferencesService', () => {

  beforeEach(() => localStorage.clear());

  it('falls back to the defaults', () => {
    expect(TestBed.inject(PreferencesService).loadConfig(DEFAULT_CONFIG)).toEqual(DEFAULT_CONFIG);
  });

  it('round-trips the options, layering them over the defaults', () => {
    const service = TestBed.inject(PreferencesService);
    service.saveConfig({ maxDepth: 4, optionSetting: 'noOptions' });
    expect(service.loadConfig(DEFAULT_CONFIG)).toEqual({ ...DEFAULT_CONFIG, maxDepth: 4, optionSetting: 'noOptions' });
  });

  it('ignores corrupt storage', () => {
    localStorage.setItem('ccg.config', '{nope');
    expect(TestBed.inject(PreferencesService).loadConfig(DEFAULT_CONFIG)).toEqual(DEFAULT_CONFIG);
  });

  it('remembers which settings groups are open', () => {
    const service = TestBed.inject(PreferencesService);
    expect(service.loadOpenGroups(['output'])).toEqual(['output']);
    service.saveOpenGroups(['parsing']);
    expect(service.loadOpenGroups(['output'])).toEqual(['parsing']);
  });

  it('ignores a corrupt groups value', () => {
    localStorage.setItem('ccg.groups', '"nope"');
    expect(TestBed.inject(PreferencesService).loadOpenGroups(['output'])).toEqual(['output']);
  });

});

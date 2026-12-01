import type { IConfig } from 'json-schema-to-case-class';

/** Any value outside the library's `supportedTextCases` leaves names untouched; this is the "No change" choice. */
export const NO_CHANGE_CASE = 'noChangeCase';

export const DEFAULT_CONFIG: IConfig = {
  maxDepth: 0,
  optionSetting: 'useOptions',
  parseRefs: true,
  generateComments: true,
  classNameTextCase: 'pascalCase',
  classParamsTextCase: NO_CHANGE_CASE,
  topLevelCaseClassName: null,
  defaultGenericType: 'Any',
  generateValidations: true,
  generateEnumerations: true
};

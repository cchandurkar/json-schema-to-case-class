import type { IConfig } from 'json-schema-to-case-class';

/**
 * The library only treats keys of its `supportedTextCases` as transforms; any other value
 * leaves names untouched. This is the sentinel used for the "No Change" choice.
 */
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

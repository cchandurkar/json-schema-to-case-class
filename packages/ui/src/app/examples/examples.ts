import simpleSchema from './simple-schema.json';
import nestedSchema from './nested-schema.json';
import localRefSchema from './local-ref-schema.json';
import latLongSchema from './lat-long-schema.json';
import stringEnumSchema from './enum-string-schema.json';
import arrayEnumSchema from './enum-array-schema.json';
import allOfSimpleSchema from './compositions-allOf-simple.json';
import allOfReferenceSchema from './compositions-allOf-references.json';
import topLevelRefs from './top-level-ref.json';
import invalidSchema from './invalid-schema.json';

export interface Example {
  label: string;
  schema: object;
}

export const EXAMPLES: readonly Example[] = [
  { label: 'Simple Schema', schema: simpleSchema },
  { label: 'Nested Schema', schema: nestedSchema },
  { label: 'Schema with local references', schema: localRefSchema },
  { label: 'Schema Validations', schema: latLongSchema },
  { label: 'Enumerations - String', schema: stringEnumSchema },
  { label: 'Enumerations - Array', schema: arrayEnumSchema },
  { label: 'Schema Composition - allOf (Simple)', schema: allOfSimpleSchema },
  { label: 'Schema Composition - allOf (With $ref)', schema: allOfReferenceSchema },
  { label: 'Top-level references', schema: topLevelRefs },
  { label: 'Invalid Schema Test', schema: invalidSchema }
];

/** Index of the example shown when the app starts. */
export const DEFAULT_EXAMPLE = 1;

export const stringifySchema = (schema: unknown, indent: number = 2): string => JSON.stringify(schema, null, indent);

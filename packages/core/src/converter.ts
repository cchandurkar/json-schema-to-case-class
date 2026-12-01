import { IConfigResolved, ICaseClassDef, IResolveRefsResult, ICaseClassDefParams, TextCaseFn } from './interfaces';
import get from 'lodash/get';
import map from 'lodash/map';
import mergeWith from 'lodash/mergeWith';
import omitBy from 'lodash/omitBy';

import * as allTextCases from 'change-case';

import $RefParser from '@apidevtools/json-schema-ref-parser';
import { validations } from './validations';
import { getEnumerationTypeName } from './formatter';

/** Type mapping between JSON Schema and Scala **/
const typeMap = {
  integer: 'Int',
  string: 'String',
  number: 'Double',
  boolean: 'Boolean',
  array: 'List',
  object: 'Any'
};

const subSchemaIdentifiers: Array<string> = ['type', 'properties']

type EnumValue = string | number | boolean;

// Scala types a generated class must not shadow.
const reservedTypeNames = [
  'Any', 'AnyRef', 'AnyVal', 'Boolean', 'Double', 'Enumeration', 'Float', 'Int', 'List', 'Long',
  'Map', 'Nothing', 'Null', 'Option', 'Seq', 'Set', 'String', 'Unit', 'Vector'
];

// Export list of supported text cases and their transform functions.
// Keys of this object can be used for `classNameTextCase` and `classParamsTextCase` config.
export const supportedTextCases: { [key: string]: TextCaseFn } = Object.keys(allTextCases)
  .filter(d => d.endsWith('Case'))
  .reduce((acc, key) => {
    return { ...acc, [key]: get(allTextCases, key) }
  }, {});

const isObjectSchema = (schema: any): boolean => {
  if (schema === null || typeof schema !== 'object' || Array.isArray(schema)) return false;
  return schema.type === 'object' || ['properties', '$ref', 'allOf'].some(key => key in schema);
};

const isTopLevelArray = (schema: any): boolean => schema.type === 'array' && !('properties' in schema);

/**
 * Validates if provided schema is valid.
 * TODO: Add more validates as deem necessary.
 *
 * @param schema
 */
export const validate = async (schema: any) : Promise<boolean> => {
  if (schema === null || typeof schema !== 'object' || Array.isArray(schema)) {
    throw new Error('Input must be a JSON Schema object');
  }
  if (isTopLevelArray(schema)) {
    if (!isObjectSchema(schema.items)) {
      throw new Error('A top-level array needs an object schema in `items` to become a case class');
    }
    return true;
  }
  const fields = ['properties', 'definitions', '$ref', 'allOf'];
  if (!fields.some(field => field in schema)) {
    throw new Error(`Require at least one of the fields at top-level: ${fields.join(', ')}`);
  }
  return true;
};

/**
 * This function basically strips the JSON Schema into simplified format
 * which can be used by formatter(s).
 *
 * @param schema
 * @param config
 */
export const stripSchema = async (schema: any, config: IConfigResolved) : Promise<ICaseClassDef> => {
  return stripSchemaObject(mergeTopLevelAllOf(schema), 1, config.topLevelCaseClassName, config);
};

// A top-level array is converted through its item schema.
const unwrapTopLevelArray = (schema: any): any => {
  if (!isTopLevelArray(schema)) return schema;
  const { items, type, ...rest } = schema;
  return { ...rest, ...items };
};

const mergeTopLevelAllOf = (schema: any): any => {
  if (!Array.isArray(schema.allOf)) return schema;
  const { allOf, ...own } = schema;
  const parts = allOf.filter((part: any) => part !== null && typeof part === 'object');
  return mergeWith({}, ...parts, own, customizer);
};

export const getSanitizers = (schema: any, config: IConfigResolved): any => {
  const root = unwrapTopLevelArray(schema);
  const hasTopLevelRef = ('properties' in root === false) && 'definitions' in root && '$ref' in root;
  return {
    pre: () => preResolveSanitize(root, hasTopLevelRef, config),
    post: (resolvedSchema: ICaseClassDef) => ensureUniqueNames(postResolveSanitize(resolvedSchema, hasTopLevelRef))
  }
}

const preResolveSanitize = (schema: any, hasTopLevelRef: boolean, config: IConfigResolved): any => {
  if (hasTopLevelRef) {
    const { $ref, ...schemaData } = schema;
    schemaData.type = 'object';
    schemaData.properties = { [config.topLevelCaseClassName]: { $ref } };
    return schemaData;
  }
  return schema
}

const postResolveSanitize = (resolvedSchema: ICaseClassDef, hasTopLevelRef: boolean): ICaseClassDef => {
  if (!hasTopLevelRef) return resolvedSchema;
  const target = resolvedSchema.parameters[0].nestedObject;
  if (!target) throw new Error('The top-level $ref must resolve to an object schema');
  return target;
}

const claimName = (taken: Map<string, string>, base: string, signature: string): string => {
  let name = base;
  let suffix = 1;
  while (taken.has(name) && taken.get(name) !== signature) name = `${base}${++suffix}`;
  taken.set(name, signature);
  return name;
};

// The class name is the innermost type of `List[List[Item]]`.
const renameInnermostType = (type: string, name: string): string => {
  return type.replace(/[A-Za-z0-9_]+(?=\]*$)/, name);
};

/**
 * Identical classes and enumerations share a name, so the formatter writes them once.
 * A different one that lands on a taken name or a Scala type gets a numeric suffix.
 */
export const ensureUniqueNames = (root: ICaseClassDef): ICaseClassDef => {
  const classes = new Map<string, string>(reservedTypeNames.map(name => [name, '']));
  const enums = new Map<string, string>();
  classes.set(root.entityName, '<root>');

  const visit = (def: ICaseClassDef): void => {
    def.parameters.forEach(param => {
      if (param.enumeration) {
        param.enumName = claimName(enums, getEnumerationTypeName(param.paramName), JSON.stringify(param.enumeration));
      }
      const nested = param.nestedObject;
      if (!nested) return;
      visit(nested);
      const base = nested.entityName;
      const name = claimName(classes, base, JSON.stringify(nested));
      if (name === base) return;
      nested.entityName = name;
      if (param.genericType) {
        param.genericType = renameInnermostType(param.genericType, name);
      } else {
        param.paramType = name;
      }
    });
  };

  visit(root);
  return root;
};

/**
 * Parse remote and local references in JSON Schema
 * @param schema
 */
export const resolveRefs = async (schema: any): Promise<IResolveRefsResult> => {
  return $RefParser
    .dereference(schema, { dereference: { circular: 'ignore' } })
    .then((result: any) => { return { error: null, schema: result } })
    .catch((err: any) => { return { error: err, schema: null } });
};

/**
 * Extract composit validation fields from the properties object.
 * We currently only support `allOf`. Here we only extract validation
 * fields. Nested subSchemas are resolved in a step before this.
 *
 * @param paramObject
 */
const extractCompositValidations = (paramObject: any): { allOf: Array<any> } => {
  const allOf: Array<any> = paramObject.allOf || [];
  const filtered = allOf.filter(subSchema => {
    return !subSchemaIdentifiers.some(key => key in subSchema)
  })
  return { allOf: filtered }
};

/**
 * Extract validation fields from the properties object.
 *
 * @param paramObject
 */
const extractValidations = (paramObject: any): { [key: string]: any } => {
  return Object.keys(paramObject)
    .filter(key => validations[key])
    .reduce((res: any, key: string) => {
      return { ...res, [key]: paramObject[key] };
    }, {})
};

const customizer = (objValue: any, srcValue: any) => {
  if (Array.isArray(objValue)) {
    return objValue.concat(srcValue);
  }
}

/**
 * Resolves composit sub-schema from `allOf`.
 * `anyOf` and `oneOf` are not yet supported.
 *
 *  @param paramObject
 */
const resolveCompositSubSchema = (paramObject: any) => {
  const allOf: Array<any> = paramObject.allOf || [];
  allOf.forEach(subSchema => {
    if (subSchemaIdentifiers.some(key => key in subSchema)) {
      paramObject = mergeWith(subSchema, paramObject, customizer)
    }
  })
  return paramObject
}

/**
 * Reads `type`, which may be a list like `['string', 'null']`: one real type plus
 * `null` is that type, nullable. Several real types have no single type.
 */
const splitType = (schemaObject: any): { type: string | undefined, nullable: boolean } => {
  const declared = schemaObject.type;
  if (!Array.isArray(declared)) return { type: declared, nullable: false };
  const realTypes = declared.filter((t: string) => t !== 'null');
  return { type: realTypes.length === 1 ? realTypes[0] : undefined, nullable: declared.includes('null') };
};

const getJsonSchemaObjectType = (schemaObject: any): string => {
  const { type } = splitType(schemaObject);
  if (type === 'array' || schemaObject.items) { return 'array'; }
  if (type === 'object' || schemaObject.properties) { return 'object'; }
  return type as string;
};

// `format` narrows a few numeric types to ones with a different Scala type.
const getFormatType = (jsonType: string, format: string | undefined): string | undefined => {
  if (jsonType === 'integer' && format === 'int64') return 'Long';
  if (jsonType === 'number' && format === 'float') return 'Float';
}

// Guesses the JSON type of values listed in `enum` or `const`.
const inferJsonType = (values: EnumValue[]): string | undefined => {
  if (values.every(v => typeof v === 'string')) return 'string';
  if (values.every(v => typeof v === 'boolean')) return 'boolean';
  if (values.every(v => typeof v === 'number')) return values.every(Number.isInteger) ? 'integer' : 'number';
}

const isEnumValue = (value: any): value is EnumValue => ['string', 'number', 'boolean'].includes(typeof value);

const getRequired = (schemaObject: any): boolean | Array<string> => {
  if (!schemaObject || !schemaObject.required) return false;
  return schemaObject.required;
}

const hasDepthConditionMet = (config: IConfigResolved, currentDepth: number): boolean => {
  return config.maxDepth !== 0 && currentDepth >= config.maxDepth
}

/**
 * Recursive function that traverses the nested JSON Schema
 * and generates the simplified version of it. Every level of the schema
 * becomes one case class.
 *
 * @param schemaObject - Schema object to parse.
 * @param currentDepth - Current depth of schema object being parsed.
 * @param entityTitle - Used for case class name if 'title' field is not provided.
 * @param config - configuration instance.
 */
const stripSchemaObject = (schemaObject: any, currentDepth: number, entityTitle: string, config: IConfigResolved) : ICaseClassDef => {

  // Text cases
  const classNameTextCase = get(supportedTextCases, config.classNameTextCase, (x: string) => x);
  const classParamsTextCase = get(supportedTextCases, config.classParamsTextCase, (x: string) => x);

  // Use schema object 'title' field to derive case class name.
  // For nested properties, use the object 'key' as case class name.
  // For top-level case class it will use `caseClassName` if 'title' field is not provided.
  const schemaObjectTitle: string = get(schemaObject, 'title', entityTitle);
  const entityName: string = classNameTextCase.call(supportedTextCases, schemaObjectTitle);
  const entityDescription: string = get(schemaObject, 'description');
  const requiredParams: boolean | string[] = get(schemaObject, 'required', false);

  // iterate over either `properties` or `definitions` array
  // A `false` schema means the property can never be present.
  const topLevelProperties: any = omitBy(schemaObject.properties, value => value === false);
  const parameters: ICaseClassDefParams[] = map(topLevelProperties, (paramObject, key) => {

    // Resolve Sub-schema. `true` and other non-objects accept anything.
    const isSchemaObject = paramObject !== null && typeof paramObject === 'object';
    paramObject = { ...resolveCompositSubSchema(isSchemaObject ? paramObject : {}) }

    // Get and convert case class parameter's name, type and description
    const paramName = classParamsTextCase(key);
    const description: string = paramObject.description;
    const validations = extractValidations(paramObject);
    const compositValidations = extractCompositValidations(paramObject);
    let nestedObject: ICaseClassDef | null = null;

    // Check if parameter has enumeration. Values that are not valid Scala names, such as
    // null, are dropped; null makes the parameter nullable instead.
    let enumeration: Array<EnumValue> | null = null;
    let isNullable = splitType(paramObject).nullable || paramObject.nullable === true;
    if ('enum' in paramObject && Array.isArray(paramObject.enum) && paramObject.enum.length) {
      isNullable = isNullable || paramObject.enum.includes(null);
      const values = paramObject.enum.filter(isEnumValue);
      if (values.length) {
        enumeration = values;
        if ('type' in paramObject === false) paramObject.type = inferJsonType(values);
      }
    } else if ('const' in paramObject && 'type' in paramObject === false && isEnumValue(paramObject.const)) {
      paramObject.type = inferJsonType([paramObject.const]);
    }

    const processPropertyField = (nestedSchemaObject: any): any => {

      // Get object type and paramType
      const paramObjectType = getJsonSchemaObjectType(nestedSchemaObject);
      let paramType: string = getFormatType(paramObjectType, nestedSchemaObject.format) ||
        get(typeMap, paramObjectType, config.defaultGenericType);
      let genericType: string | null = paramType === 'List' ? config.defaultGenericType : null;

      // If we have reached the depth limit, bail-out
      if (hasDepthConditionMet(config, currentDepth)) {
        return { paramType, genericType };
      }

      // Process nested array first as it does not consume depth
      // Arrays with missing or tuple-form `items` keep the default generic type.
      const items = nestedSchemaObject.items;
      const hasSingleItemSchema = items !== null && typeof items === 'object' && !Array.isArray(items);
      if (paramObjectType === 'array' && hasSingleItemSchema) {
        const arrayItemType = getJsonSchemaObjectType(items);
        if (arrayItemType === 'object') {
          nestedObject = stripSchemaObject(items, currentDepth + 1, paramName, config);
          genericType = nestedObject.entityName
        } else {
          const itemValues = Array.isArray(items.enum) ? items.enum.filter(isEnumValue) : [];
          enumeration = itemValues.length ? itemValues : enumeration;
          const nestedTypes = processPropertyField(items);
          genericType = nestedTypes.paramType;
          if (nestedTypes.genericType) {
            genericType += `[${nestedTypes.genericType}]`;
          }
        }
      }

      // Process nested objects
      if (paramObjectType === 'object') {
        nestedObject = stripSchemaObject(nestedSchemaObject, currentDepth + 1, paramName, config);
        paramType = nestedObject.entityName;
      }

      return { paramType, genericType };

    }

    const { paramType, genericType } = processPropertyField(paramObject);

    // 1. Either object property has `required` boolean field set to true OR
    // 2. ParamName is present in the parent object's required array.
    const paramObjectRequiredField = 'required' in paramObject && getRequired(paramObject) === true;
    const paramObjectRequired = Array.isArray(requiredParams) && requiredParams.includes(key);
    const isRequired = paramObjectRequiredField || paramObjectRequired;
    return {
      paramName,
      isRequired,
      isNullable,
      paramType,
      genericType,
      enumeration,
      description,
      validations,
      compositValidations,
      nestedObject
    };

  });

  // Return parsed result for this schema object
  return {
    entityName,
    entityDescription,
    parameters
  };

};

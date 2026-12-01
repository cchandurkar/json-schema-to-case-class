const arrayLikeValidationOps: any = {
  minItems: {
    lhs: (paramName: string, value: any) => value === 1 ? `${paramName}.nonEmpty` : `${paramName}.length`,
    comparator: (paramName: string, value: any) => value === 1 ? null : '>=',
    rhs: (paramName: string, value: any) => value === 1 ? null : value,
    msg: (paramName: string, value: any) => `\`${paramName}\` must have minimum ${value} item(s)`
  },
  maxItems: {
    lhs: (paramName: string, value: any) => value === 0 ? `${paramName}.isEmpty` : `${paramName}.length`,
    comparator: (paramName: string, value: any) => value === 0 ? null : '<=',
    rhs: (paramName: string, value: any) => value === 0 ? null : value,
    msg: (paramName: string, value: any) => `\`${paramName}\` must have maximum ${value} item(s)`
  },
  uniqueItems: {
    // Refers to the parameter twice, so optional params need a named lambda argument.
    namedLambdaParam: true,
    skipWhen: (value: any) => value === false,
    lhs: (paramName: string, value: any) => `${paramName}.length`,
    comparator: (paramName: string, value: any) => '==',
    rhs: (paramName: string, value: any) => `${paramName}.distinct.length`,
    msg: (paramName: string, value: any) => `\`${paramName}\` must have unique items`
  }
}

const numberLikeValidationOps: any = {
  multipleOf: {
    lhs: (paramName: string, value: any) => paramName,
    comparator: (paramName: string, value: any) => '%',
    rhs: (paramName: string, value: any) => `${value} == 0`,
    msg: (paramName: string, value: any) => `\`${paramName}\` must be multiple of (divisible by) ${value}`
  },
  maximum: {
    lhs: (paramName: string, value: any) => paramName,
    comparator: (paramName: string, value: any) => '<=',
    rhs: (paramName: string, value: any) => value,
    msg: (paramName: string, value: any) => `\`${paramName}\` must be less than or equal to ${value}`
  },
  exclusiveMaximum: {
    // Draft-4 uses a boolean modifier of `maximum`/`minimum`, which has no standalone assertion.
    skipWhen: (value: any) => typeof value === 'boolean',
    lhs: (paramName: string, value: any) => paramName,
    comparator: (paramName: string, value: any) => '<',
    rhs: (paramName: string, value: any) => value,
    msg: (paramName: string, value: any) => `\`${paramName}\` must be less than ${value}`
  },
  minimum: {
    lhs: (paramName: string, value: any) => paramName,
    comparator: (paramName: string, value: any) => '>=',
    rhs: (paramName: string, value: any) => value,
    msg: (paramName: string, value: any) => `\`${paramName}\` must be greater than or equal to ${value}`
  },
  exclusiveMinimum: {
    // Draft-4 uses a boolean modifier of `maximum`/`minimum`, which has no standalone assertion.
    skipWhen: (value: any) => typeof value === 'boolean',
    lhs: (paramName: string, value: any) => paramName,
    comparator: (paramName: string, value: any) => '>',
    rhs: (paramName: string, value: any) => value,
    msg: (paramName: string, value: any) => `\`${paramName}\` must be greater than ${value}`
  }
}

const escapeScalaString = (value: string): string => value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

const stringLikeValidationOps: any = {
  maxLength: {
    lhs: (paramName: string, value: any) => `${paramName}.length`,
    comparator: (paramName: string, value: any) => '<=',
    rhs: (paramName: string, value: any) => value,
    msg: (paramName: string, value: any) => `\`${paramName}\` does not meet maximum length of ${value}`
  },
  minLength: {
    lhs: (paramName: string, value: any) => value === 1 ? `${paramName}.nonEmpty` : `${paramName}.length`,
    comparator: (paramName: string, value: any) => value === 1 ? null : '>=',
    rhs: (paramName: string, value: any) => value === 1 ? null : value,
    msg: (paramName: string, value: any) => `\`${paramName}\` does not meet minimum length of ${value}`
  },
  pattern: {
    lhs: (paramName: string, value: any) => `${paramName}.matches("${escapeScalaString(String(value))}")`,
    comparator: (paramName: string, value: any) => null,
    rhs: (paramName: string, value: any) => null,
    msg: (paramName: string, value: any) => `\`${paramName}\` does not match the pattern`
  }
};

const objectLikeValidations = {
  // minProperties - NOT SUPPORTED
  // maxProperties - NOT SUPPORTED
  // required - Case class parameters are wrapped in `Option[]` if they are NOT required.
};

export const validations: any = {
  ...arrayLikeValidationOps,
  ...numberLikeValidationOps,
  ...stringLikeValidationOps,
  ...objectLikeValidations
}

const formatEquation = (lhs: string, comparator: string, rhs: string): string => {
  let equation = lhs;
  if (comparator !== null) equation += ` ${comparator}`;
  if (rhs !== null) equation += ` ${rhs}`;
  return equation;
}

const generateAssertionFromOp = (lhs: string, comparator: string, rhs: string, msg: string) => {
  return `assert( ${formatEquation(lhs, comparator, rhs)}, "${msg}" )`
}

const generateOptionalAssertionFromOp = (paramName: string, lhs: string, comparator: string, rhs: string, msg: string, lambdaParam: string | null) => {
  const body = formatEquation(lhs, comparator, rhs);
  return `assert( ${paramName}.forall(${lambdaParam ? `${lambdaParam} => ` : ''}${body}), "${msg}" )`
}

/**
 * @param opName - JSON Schema validation keyword.
 * @param paramName - Plain parameter name, used in the failure message.
 * @param value - Value of the validation keyword.
 * @param isOptional - Whether the parameter is wrapped in `Option`.
 * @param codeName - Name to use in generated code (e.g. backticked). Defaults to `paramName`.
 */
export const generateAssertion = (opName: string, paramName: string, value: any, isOptional: boolean, codeName: string = paramName): string | null => {
  if (!(opName in validations)) return null;
  const op: any = validations[opName];
  if (op.skipWhen && op.skipWhen(value)) return null;
  if (isOptional) {
    const lambdaParam = op.namedLambdaParam ? 'x' : null;
    const arg = lambdaParam || '_';
    return generateOptionalAssertionFromOp(codeName, op.lhs(arg, value), op.comparator(arg, value), op.rhs(arg, value), op.msg(paramName, value), lambdaParam)
  } else {
    return generateAssertionFromOp(op.lhs(codeName, value), op.comparator(codeName, value), op.rhs(codeName, value), op.msg(paramName, value))
  }
}

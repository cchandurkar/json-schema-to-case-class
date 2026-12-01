import SchemaConverter from '../src/';
import { expect } from 'chai';

const convert = SchemaConverter.convert;

const count = (haystack: string, needle: string): number => haystack.split(needle).length - 1;

const rejects = async (promise: Promise<any>): Promise<Error> => {
  try { await promise; } catch (e: any) { return e; }
  throw new Error('Expected the promise to reject');
};

describe('Boolean schemas', () => {

  it('treats `true` as an unconstrained property', async () => {
    const out = await convert({ title: 'A', type: 'object', required: ['any'], properties: { any: true } });
    expect(out).to.contain('any: Any');
  });

  it('leaves out a property whose schema is `false`', async () => {
    const out = await convert({ title: 'A', type: 'object', properties: { never: false, ok: { type: 'string' } } });
    expect(out).to.not.contain('never');
    expect(out).to.contain('ok: Option[String]');
  });

  it('accepts boolean `items`', async () => {
    const out = await convert({ title: 'A', type: 'object', required: ['xs'], properties: { xs: { type: 'array', items: true } } });
    expect(out).to.contain('xs: List[Any]');
  });

});

describe('Enumerations with unusual values', () => {

  const withEnum = (values: any[]) => ({ title: 'A', type: 'object', required: ['kind'], properties: { kind: { enum: values } } });

  it('drops null and marks the property optional', async () => {
    const out = await convert(withEnum(['a', 'b', null]), { generateEnumerations: true });
    expect(out).to.contain('val a, b = Value');
    expect(out).to.not.contain('null');
    expect(out).to.contain('kind: Option[KindEnum.Value]');
  });

  it('backticks numbers and names that are not Scala identifiers', async () => {
    const out = await convert(withEnum([1, 2]), { generateEnumerations: true });
    expect(out).to.contain('val `1`, `2` = Value');
    const dashed = await convert(withEnum(['in-progress', 'done']), { generateEnumerations: true });
    expect(dashed).to.contain('val `in-progress`, done = Value');
  });

  it('backticks reserved words', async () => {
    const out = await convert(withEnum(['class', 'ok']), { generateEnumerations: true });
    expect(out).to.contain('val `class`, ok = Value');
  });

  it('ignores an enum that only holds null', async () => {
    const out = await convert(withEnum([null]), { generateEnumerations: true });
    expect(out).to.not.contain('Enumeration');
  });

});

describe('Class and enumeration names', () => {

  const address = (title: string, field: string) => ({
    type: 'object', title, properties: { [field]: { type: 'string' } }
  });

  it('numbers a nested class that reuses a name with a different shape', async () => {
    const out = await convert({
      title: 'Root',
      type: 'object',
      required: ['home', 'work'],
      properties: { home: address('Addr', 'street'), work: address('Addr', 'zip') }
    });
    expect(count(out, 'case class Addr (')).to.equal(1);
    expect(count(out, 'case class Addr2 (')).to.equal(1);
    expect(out).to.contain('home: Addr,');
    expect(out).to.contain('work: Addr2');
  });

  it('emits a class once when the same definition is referenced twice', async () => {
    const out = await convert({
      title: 'Root',
      type: 'object',
      required: ['home', 'work'],
      definitions: { addr: address('Addr', 'street') },
      properties: { home: { $ref: '#/definitions/addr' }, work: { $ref: '#/definitions/addr' } }
    });
    expect(count(out, 'case class Addr (')).to.equal(1);
    expect(out).to.contain('home: Addr,');
    expect(out).to.contain('work: Addr');
  });

  it('numbers array item classes that collide', async () => {
    const out = await convert({
      title: 'Root',
      type: 'object',
      required: ['a', 'b'],
      properties: {
        a: { type: 'array', items: address('Item', 'x') },
        b: { type: 'array', items: address('Item', 'y') }
      }
    });
    expect(out).to.contain('a: List[Item],');
    expect(out).to.contain('b: List[Item2]');
  });

  it('does not let a nested class shadow a Scala type', async () => {
    const out = await convert({
      title: 'Root',
      type: 'object',
      required: ['list'],
      properties: { list: { type: 'object', properties: { a: { type: 'string' } } } }
    });
    expect(out).to.not.contain('case class List (');
    expect(out).to.contain('list: List2');
  });

  it('does not let a nested class reuse the top-level name', async () => {
    const out = await convert({
      title: 'Root',
      type: 'object',
      required: ['child'],
      properties: { child: address('Root', 'x') }
    });
    expect(count(out, 'case class Root (')).to.equal(1);
    expect(out).to.contain('child: Root2');
  });

  const statusIn = (values: string[]) => ({
    type: 'object', required: ['status'], properties: { status: { type: 'string', enum: values } }
  });

  it('numbers enumerations that share a name but not values', async () => {
    const out = await convert(
      { title: 'Root', type: 'object', required: ['a', 'b'], properties: { a: statusIn(['x', 'y']), b: statusIn(['p', 'q']) } },
      { generateEnumerations: true }
    );
    expect(count(out, 'object StatusEnum extends')).to.equal(1);
    expect(count(out, 'object StatusEnum2 extends')).to.equal(1);
    expect(out).to.contain('status: StatusEnum.Value');
    expect(out).to.contain('status: StatusEnum2.Value');
  });

  it('emits an identical enumeration once', async () => {
    const out = await convert(
      { title: 'Root', type: 'object', required: ['a', 'b'], properties: { a: statusIn(['x', 'y']), b: statusIn(['x', 'y']) } },
      { generateEnumerations: true }
    );
    expect(count(out, 'object StatusEnum extends')).to.equal(1);
    expect(out).to.not.contain('StatusEnum2');
  });

});

describe('Number formats', () => {

  const withProp = (prop: any) => ({ title: 'A', type: 'object', required: ['n'], properties: { n: prop } });

  it('maps integer int64 to Long', async () => {
    expect(await convert(withProp({ type: 'integer', format: 'int64' }))).to.contain('n: Long');
  });

  it('keeps integer int32 and plain integer as Int', async () => {
    expect(await convert(withProp({ type: 'integer', format: 'int32' }))).to.contain('n: Int');
    expect(await convert(withProp({ type: 'integer' }))).to.contain('n: Int');
  });

  it('maps number float to Float and keeps double as Double', async () => {
    expect(await convert(withProp({ type: 'number', format: 'float' }))).to.contain('n: Float');
    expect(await convert(withProp({ type: 'number', format: 'double' }))).to.contain('n: Double');
  });

  it('applies the format to array items', async () => {
    const out = await convert(withProp({ type: 'array', items: { type: 'integer', format: 'int64' } }));
    expect(out).to.contain('n: List[Long]');
  });

});

describe('Nullable types', () => {

  const withProp = (prop: any, required = true) => ({ title: 'A', type: 'object', required: required ? ['v'] : [], properties: { v: prop } });

  it('wraps `type: [X, "null"]` in Option even when required', async () => {
    expect(await convert(withProp({ type: ['string', 'null'] }))).to.contain('v: Option[String]');
  });

  it('wraps OpenAPI `nullable: true` in Option even when required', async () => {
    expect(await convert(withProp({ type: 'integer', nullable: true }))).to.contain('v: Option[Int]');
  });

  it('keeps the type when the property is a nullable object', async () => {
    const out = await convert(withProp({ type: ['object', 'null'], properties: { a: { type: 'string' } } }));
    expect(out).to.contain('v: Option[V]');
    expect(out).to.contain('case class V (');
  });

  it('leaves nullable properties bare when Option is turned off', async () => {
    const out = await convert(withProp({ type: ['string', 'null'] }), { optionSetting: 'noOptions' });
    expect(out).to.contain('v: String');
    expect(out).to.not.contain('Option');
  });

  it('falls back to the default type for a union of several types', async () => {
    expect(await convert(withProp({ type: ['string', 'integer'] }))).to.contain('v: Any');
  });

  it('uses the single type of a one-element `type` array', async () => {
    expect(await convert(withProp({ type: ['integer'] }))).to.contain('v: Int');
  });

});

describe('const', () => {

  const withConst = (value: any) => ({ title: 'A', type: 'object', required: ['v'], properties: { v: { const: value } } });

  it('types a property by the const value', async () => {
    expect(await convert(withConst('fixed'))).to.contain('v: String');
    expect(await convert(withConst(3))).to.contain('v: Int');
    expect(await convert(withConst(1.5))).to.contain('v: Double');
    expect(await convert(withConst(true))).to.contain('v: Boolean');
  });

  it('prefers an explicit type over the const value', async () => {
    const out = await convert({ title: 'A', type: 'object', required: ['v'], properties: { v: { type: 'number', const: 3 } } });
    expect(out).to.contain('v: Double');
  });

});

describe('Top-level schema shapes', () => {

  it('merges a top-level allOf into one class', async () => {
    const out = await convert({
      title: 'Merged',
      allOf: [
        { type: 'object', properties: { a: { type: 'string' } }, required: ['a'] },
        { properties: { b: { type: 'integer' } } }
      ]
    });
    expect(out).to.contain('case class Merged (');
    expect(out).to.contain('a: String');
    expect(out).to.contain('b: Option[Int]');
  });

  it('merges a top-level allOf made of local references', async () => {
    const out = await convert({
      title: 'Merged',
      definitions: {
        base: { type: 'object', properties: { id: { type: 'integer' } }, required: ['id'] },
        extra: { type: 'object', properties: { note: { type: 'string' } } }
      },
      allOf: [{ $ref: '#/definitions/base' }, { $ref: '#/definitions/extra' }]
    });
    expect(out).to.contain('id: Int');
    expect(out).to.contain('note: Option[String]');
  });

  it('converts the item schema of a top-level array', async () => {
    const out = await convert({
      type: 'array',
      items: { type: 'object', title: 'Row', properties: { x: { type: 'string' } } }
    });
    expect(out).to.contain('case class Row (');
    expect(out).to.contain('x: Option[String]');
  });

  it('converts a top-level array whose items are a reference', async () => {
    const out = await convert({
      type: 'array',
      definitions: { row: { type: 'object', title: 'Row', properties: { x: { type: 'string' } } } },
      items: { $ref: '#/definitions/row' }
    });
    expect(out).to.contain('case class Row (');
  });

  it('explains that a top-level array of primitives cannot become a case class', async () => {
    const error = await rejects(convert({ type: 'array', items: { type: 'string' } }));
    expect(error.message).to.contain('object');
    expect(error.message).to.not.contain('Require at least');
  });

  it('reports a reference to a non-object instead of crashing', async () => {
    const error = await rejects(convert({ $ref: '#/definitions/a', definitions: { a: { type: 'string' } } }));
    expect(error.message).to.contain('object');
    expect(error.message).to.not.contain('Cannot read properties');
  });

  it('names the supported top-level fields when none is present', async () => {
    const error = await rejects(convert({ foo: 1 }));
    expect(error.message).to.contain('allOf');
  });

});

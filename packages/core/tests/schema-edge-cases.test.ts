import SchemaConverter from '../src/';
import { validate } from '../src/converter';
import { expect } from 'chai';

describe('Arrays without usable `items`', () => {

  it('falls back to the default generic type when `items` is missing', async () => {
    const out = await SchemaConverter.convert({ title: 'A', type: 'object', required: ['xs'], properties: { xs: { type: 'array' } } });
    expect(out).to.contain('xs: List[Any]');
  });

  it('honours defaultGenericType when `items` is missing', async () => {
    const out = await SchemaConverter.convert(
      { title: 'A', type: 'object', required: ['xs'], properties: { xs: { type: 'array' } } },
      { defaultGenericType: 'String' }
    );
    expect(out).to.contain('xs: List[String]');
  });

  it('does not crash on tuple-form `items`', async () => {
    const out = await SchemaConverter.convert({
      title: 'A',
      type: 'object',
      required: ['xs'],
      properties: { xs: { type: 'array', items: [{ type: 'string' }, { type: 'integer' }] } }
    });
    expect(out).to.contain('xs: List[Any]');
  });

});

describe('Function validate()', () => {

  it('accepts schemas with properties, definitions or a $ref', async () => {
    expect(await validate({ properties: {} })).to.equal(true);
    expect(await validate({ definitions: {} })).to.equal(true);
    expect(await validate({ $ref: '#/definitions/a', definitions: {} })).to.equal(true);
  });

  it('rejects schemas with none of the supported top-level fields', async () => {
    let error: Error | null = null;
    try { await validate({ foo: 1 }); } catch (e: any) { error = e; }
    expect(error).to.not.equal(null);
    expect(error?.message).to.contain('Require at least');
  });

  it('rejects null and non-object schemas', async () => {
    for (const bad of [null, undefined, 'str', 42, [], true]) {
      let error: Error | null = null;
      try { await validate(bad); } catch (e: any) { error = e; }
      expect(error, `input: ${JSON.stringify(bad)}`).to.not.equal(null);
      expect(error?.message).to.contain('JSON Schema object');
    }
  });

  it('is enforced by convert() with a clear error', async () => {
    for (const bad of [{ foo: 1 }, null]) {
      let error: Error | null = null;
      try { await SchemaConverter.convert(bad); } catch (e: any) { error = e; }
      expect(error).to.not.equal(null);
      expect(error?.message).to.not.contain('Cannot use');
    }
  });

});

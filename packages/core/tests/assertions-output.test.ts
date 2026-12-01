import { generateAssertion } from '../src/validations';
import SchemaConverter from '../src/';
import { expect } from 'chai';

describe('Generated assertions are valid Scala', () => {

  it('uses `==` rather than scalactic-only `===`', () => {
    expect(generateAssertion('multipleOf', 'age', 5, false)).to.contain('age % 5 == 0');
    expect(generateAssertion('uniqueItems', 'tags', true, false)).to.contain('tags.length == tags.distinct.length');
  });

  it('uses a named lambda parameter for optional uniqueItems', () => {
    // `_.length == _.distinct.length` would expand to a two-parameter lambda.
    expect(generateAssertion('uniqueItems', 'tags', true, true))
      .to.equal('assert( tags.forall(x => x.length == x.distinct.length), "`tags` must have unique items" )');
  });

  it('emits no assertion for `uniqueItems: false`', () => {
    expect(generateAssertion('uniqueItems', 'tags', false, false)).to.equal(null);
    expect(generateAssertion('uniqueItems', 'tags', false, true)).to.equal(null);
  });

  it('emits no assertion for draft-4 boolean exclusiveMinimum/Maximum', () => {
    expect(generateAssertion('exclusiveMinimum', 'age', true, false)).to.equal(null);
    expect(generateAssertion('exclusiveMaximum', 'age', false, true)).to.equal(null);
  });

  it('escapes backslashes and quotes in `pattern`', () => {
    expect(generateAssertion('pattern', 'zip', '^\\d{3}$', false))
      .to.equal('assert( zip.matches("^\\\\d{3}$"), "`zip` does not match the pattern" )');
    expect(generateAssertion('pattern', 'q', 'a"b', false))
      .to.equal('assert( q.matches("a\\"b"), "`q` does not match the pattern" )');
  });

  it('uses the backticked name in code but the plain name in the message', () => {
    expect(generateAssertion('minLength', 'type', 2, false, '`type`'))
      .to.equal('assert( `type`.length >= 2, "`type` does not meet minimum length of 2" )');
    expect(generateAssertion('minLength', 'type', 2, true, '`type`'))
      .to.equal('assert( `type`.forall(_.length >= 2), "`type` does not meet minimum length of 2" )');
  });

  it('backticks reserved-word params inside the case class body', async () => {
    const schema = {
      title: 'A',
      type: 'object',
      required: ['type'],
      properties: { type: { type: 'string', minLength: 2 } }
    };
    const out = await SchemaConverter.convert(schema, { generateValidations: true });
    expect(out).to.contain('assert( `type`.length >= 2');
    expect(out).to.not.match(/assert\( type\./);
  });

});

import { TestBed } from '@angular/core/testing';
import { ConversionService } from './conversion.service';
import { DEFAULT_CONFIG } from '../../settings/default-config';
import { analyticsStub } from '../../testing';

describe('ConversionService', () => {

  const service = () => {
    TestBed.configureTestingModule({ providers: [analyticsStub()] });
    return TestBed.inject(ConversionService);
  };

  it('converts a schema', async () => {
    const result = await service().convert(JSON.stringify({ title: 'A', type: 'object', required: ['x'], properties: { x: { type: 'integer' } } }), DEFAULT_CONFIG);
    expect(result.output).toContain('case class A');
    expect(result.output).toContain('x: Int');
    expect(result.errors).toEqual([]);
  });

  it('returns an empty result for blank input', async () => {
    expect(await service().convert('   ', DEFAULT_CONFIG)).toEqual({ output: '', errors: [], warnings: [] });
  });

  it('reports invalid JSON as an error instead of throwing', async () => {
    const result = await service().convert('{', DEFAULT_CONFIG);
    expect(result.errors.map(e => e.title)).toEqual(['Invalid JSON']);
  });

  it('points invalid JSON at its line', async () => {
    const result = await service().convert('{\n  "a": 1,\n  "b": \n}', DEFAULT_CONFIG);
    expect(result.errors[0].title).toBe('Invalid JSON');
    expect(result.errors[0].line).toBe(4);
  });

  it('explains converter failures in plain language', async () => {
    const result = await service().convert('{"foo":1}', DEFAULT_CONFIG);
    expect(result.output).toBe('');
    expect(result.errors[0].title).toBe('Nothing to convert');
    expect(result.errors[0].description).toContain('"properties", "definitions" or "$ref"');
  });

  it('points a missing reference at the line that uses it', async () => {
    const text = '{\n  "title": "A",\n  "properties": {\n    "b": { "$ref": "#/definitions/nope" }\n  }\n}';
    const result = await service().convert(text, DEFAULT_CONFIG);
    expect(result.errors[0].title).toBe('Reference not found');
    expect(result.errors[0].description).toContain('#/definitions/nope');
    expect(result.errors[0].line).toBe(4);
  });

  it('returns clean output without the library\'s padding', async () => {
    const result = await service().convert(JSON.stringify({ title: 'A', properties: { x: { type: 'string' } } }), DEFAULT_CONFIG);
    expect(result.output.startsWith('\n')).toBe(false);
    expect(result.output.endsWith('\n')).toBe(true);
    expect(result.output.endsWith('\n\n')).toBe(false);
  });

  it('warns about unsupported compositions but still converts', async () => {
    const result = await service().convert(JSON.stringify({ title: 'A', properties: { v: { oneOf: [{ type: 'string' }] } } }), DEFAULT_CONFIG);
    expect(result.warnings.map(w => w.title)).toEqual(['anyOf and oneOf are not converted yet']);
    expect(result.output).toContain('case class A');
  });

  it('honours the options', async () => {
    const converter = service();
    const schema = JSON.stringify({ title: 'A', properties: { x: { type: 'string' } } });
    expect((await converter.convert(schema, { ...DEFAULT_CONFIG, optionSetting: 'useOptions' })).output).toContain('Option[String]');
    expect((await converter.convert(schema, { ...DEFAULT_CONFIG, optionSetting: 'noOptions' })).output).not.toContain('Option');
  });

});

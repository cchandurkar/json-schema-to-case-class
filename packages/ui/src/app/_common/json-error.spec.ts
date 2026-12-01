import { findJsonErrorIndex } from './json-error';

describe('findJsonErrorIndex', () => {

  it('accepts valid JSON, however it is formatted', () => {
    for (const text of ['{}', '[]', '"a\\u00e9\\n"', '-1.5e+3', 'true', ' { "a" : [ 1 , null , {"b":false} ] } ', '{"k":"\\"q\\""}']) {
      expect(findJsonErrorIndex(text), text).toBeNull();
    }
  });

  it('agrees with JSON.parse on what is valid', () => {
    const samples = ['{"a":}', '{a:1}', "{'a':1}", '[1,]', '{"a":1,}', '01', '1.', '"\\x"', '{"a" 1}', '[', '', '{"a":1} x', 'tru', '"\t"'];
    for (const text of samples) {
      let valid = true;
      try { JSON.parse(text); } catch { valid = false; }
      expect(findJsonErrorIndex(text) === null, JSON.stringify(text)).toBe(valid);
    }
  });

  it('points at the offending character', () => {
    expect(findJsonErrorIndex('{"a": }')).toBe(6);
    expect(findJsonErrorIndex('{"a": 1,}')).toBe(8);
    expect(findJsonErrorIndex('[1, 2')).toBe(5);
    expect(findJsonErrorIndex('{"a":1} x')).toBe(8);
  });

});

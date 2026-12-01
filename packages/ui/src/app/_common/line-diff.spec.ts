import { changedRows } from './line-diff';

describe('changedRows', () => {

  it('returns the rows that are new in the next text', () => {
    const previous = 'a\nb\nc\nd\ne';
    const next = 'a\nb\nCHANGED\nd\ne';
    expect(changedRows(previous, next)).toEqual([2]);
  });

  it('counts repeated lines as a multiset', () => {
    expect(changedRows('x\nx\ny\nz\nw', 'x\nx\nx\ny\nz\nw')).toEqual([2]);
  });

  it('ignores blank lines', () => {
    expect(changedRows('a\nb\nc\nd', 'a\n\nb\nc\nd')).toEqual([]);
  });

  it('reports nothing when there was no previous text', () => {
    expect(changedRows('', 'a\nb')).toEqual([]);
    expect(changedRows('a\nb', '')).toEqual([]);
  });

  it('reports nothing when most of the text was replaced', () => {
    expect(changedRows('a\nb\nc\nd', 'w\nx\ny\nz')).toEqual([]);
  });

});

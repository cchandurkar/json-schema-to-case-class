import { indentWithTabs } from './browser-utils';

describe('indentWithTabs', () => {

  it('converts every line\'s leading groups of four spaces', () => {
    expect(indentWithTabs('a\n    b\n        c')).toBe('a\n\tb\n\t\tc');
  });

  it('leaves spaces inside lines and partial indents alone', () => {
    expect(indentWithTabs('x:    Int\n  y')).toBe('x:    Int\n  y');
  });

});

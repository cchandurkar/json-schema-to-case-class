/**
 * Index of the first character that makes `text` invalid JSON, or null when it is valid.
 * `JSON.parse` messages are worded differently by every engine and often carry no position,
 * so this small scanner finds the spot the same way everywhere.
 */
export function findJsonErrorIndex(text: string): number | null {
  const length = text.length;
  let i = 0;

  class Failure {
    constructor(readonly index: number) {}
  }
  const fail = (): never => { throw new Failure(i); };

  const skipWhitespace = (): void => {
    while (i < length && ' \t\n\r'.includes(text[i])) i++;
  };

  const consume = (char: string): void => {
    if (text[i] !== char) fail();
    i++;
  };

  const string = (): void => {
    consume('"');
    while (i < length) {
      const char = text[i];
      if (char === '"') { i++; return; }
      if (char < ' ') fail();
      if (char === '\\') {
        i++;
        if (text[i] === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(text.slice(i + 1, i + 5))) fail();
          i += 5;
        } else if ('"\\/bfnrt'.includes(text[i] ?? '')) {
          i++;
        } else {
          fail();
        }
      } else {
        i++;
      }
    }
    fail();
  };

  const number = (): void => {
    const match = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
    match.lastIndex = i;
    const found = match.exec(text);
    if (!found) fail();
    i += found![0].length;
  };

  const list = (open: string, close: string, item: () => void): void => {
    consume(open);
    skipWhitespace();
    if (text[i] === close) { i++; return; }
    for (;;) {
      skipWhitespace();
      item();
      skipWhitespace();
      if (text[i] === ',') { i++; continue; }
      consume(close);
      return;
    }
  };

  const value = (): void => {
    skipWhitespace();
    const char = text[i];
    if (char === '{') {
      list('{', '}', () => { string(); skipWhitespace(); consume(':'); value(); });
    } else if (char === '[') {
      list('[', ']', value);
    } else if (char === '"') {
      string();
    } else if (char === '-' || (char >= '0' && char <= '9')) {
      number();
    } else {
      const literal = ['true', 'false', 'null'].find(word => text.startsWith(word, i));
      if (!literal) fail();
      i += literal!.length;
    }
  };

  try {
    value();
    skipWhitespace();
    if (i < length) fail();
    return null;
  } catch (error) {
    if (error instanceof Failure) return error.index;
    throw error;
  }
}

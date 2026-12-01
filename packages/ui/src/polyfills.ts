// `@apidevtools/json-schema-ref-parser` (used by the core library) reads a global `Buffer`,
// which doesn't exist in browsers.
import { Buffer } from 'buffer';

(globalThis as any).Buffer ??= Buffer;

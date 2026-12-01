import { Injectable, inject, isDevMode } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import SchemaConverter, { type IConfig } from 'json-schema-to-case-class';

import { findJsonErrorIndex } from '../../_common/json-error';
import { AnalyticsService } from '../analytics/analytics.service';

export interface Message {
  title: string;
  description: string;
  /** One-based line of the schema text this message is about. */
  line?: number;
}

export interface ConversionResult {
  output: string;
  errors: Message[];
  warnings: Message[];
}

export const EMPTY_RESULT: ConversionResult = { output: '', errors: [], warnings: [] };

const lineOfIndex = (text: string, index: number): number => text.slice(0, index).split('\n').length;

/** Turns a converter failure into a plain-language problem, pointing at the schema line when it can. */
const explainConversionError = (text: string, error: unknown): Message => {
  const detail = error instanceof Error ? error.message : String(error);

  const pointer = /\$ref pointer "([^"]+)"/.exec(detail)?.[1];
  if (pointer) {
    const at = text.indexOf(`"${pointer}"`);
    return {
      title: 'Reference not found',
      description: `The schema points to ${pointer}, but nothing is defined there. Add it, or fix the pointer.`,
      line: at >= 0 ? lineOfIndex(text, at) : undefined
    };
  }
  if (detail.includes('Require at least one of the fields')) {
    return {
      title: 'Nothing to convert',
      description: 'The schema needs a top-level "properties", "definitions" or "$ref".'
    };
  }
  return { title: 'Could not convert the schema', description: detail };
};

/** The converter only runs in dev mode and on these hosts (the prerender step serves the build on localhost:4000). */
const ALLOWED_HOSTS = ['cchandurkar.github.io', 'localhost:4000'];
const SITE_URL = 'https://cchandurkar.github.io/json-schema-to-case-class';
const COMPOSITION_KEYWORDS = ['anyOf', 'oneOf'];

@Injectable({ providedIn: 'root' })
export class ConversionService {

  private analytics = inject(AnalyticsService);
  private host = inject(DOCUMENT).location.host;

  readonly isAllowed = isDevMode() || ALLOWED_HOSTS.includes(this.host);

  /** Converts schema text into scala case classes. Failures are reported in the result, never thrown. */
  async convert(text: string, config: IConfig): Promise<ConversionResult> {

    if (!this.isAllowed) {
      return {
        ...EMPTY_RESULT,
        errors: [{
          title: 'Failed to initialize the engine',
          description: `Try reloading the page, or visit ${SITE_URL}`
        }]
      };
    }

    if (text.trim().length === 0) {
      return EMPTY_RESULT;
    }

    let schema: unknown;
    try {
      schema = JSON.parse(text);
    } catch {
      const index = findJsonErrorIndex(text);
      const line = index === null ? undefined : lineOfIndex(text, index);
      return {
        ...EMPTY_RESULT,
        errors: [{
          title: 'Invalid JSON',
          description: line
            ? `The editor text is not valid JSON. Check around line ${line}.`
            : 'The editor text is not valid JSON.',
          line
        }]
      };
    }

    const warnings: Message[] = [];
    if (COMPOSITION_KEYWORDS.some(keyword => text.includes(keyword))) {
      warnings.push({
        title: 'anyOf and oneOf are not converted yet',
        description: 'Only allOf compositions are supported. Properties that use anyOf or oneOf come out as the default generic type.'
      });
    }

    this.analytics.logEvent('Convert', { contentLength: text.length });

    try {
      // The library pads its output with blank lines; the panes and the clipboard get clean text.
      return { output: (await SchemaConverter.convert(schema, config)).trim() + '\n', errors: [], warnings };
    } catch (err) {
      return { output: '', warnings, errors: [explainConversionError(text, err)] };
    }
  }

}

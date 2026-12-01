#! /usr/bin/env node
import { createCommand, processSchema, reportError } from './program';

const program = createCommand();
program.action((src: string, options: any) => {
  processSchema(src, options).catch((err: Error) => reportError(err, options));
});
program.parse();

import { appVersion } from '../../src/cli/utils';
import { reportError } from '../../src/cli/program';
import { expect } from 'chai';
import * as sinon from 'sinon';
import { tmpdir } from 'os';
import { version } from '../../package.json';

describe('CLI utils', () => {

  it('reads the version from the package, not from the current directory', () => {
    const cwd = process.cwd();
    process.chdir(tmpdir());
    try {
      expect(appVersion()).to.equal(version);
    } finally {
      process.chdir(cwd);
    }
  });

});

describe('CLI error reporting', () => {

  let errorStub: sinon.SinonStub;
  let previousExitCode: typeof process.exitCode;

  beforeEach(() => {
    errorStub = sinon.stub(console, 'error');
    previousExitCode = process.exitCode;
    process.exitCode = undefined;
  });

  afterEach(() => {
    errorStub.restore();
    process.exitCode = previousExitCode;
  });

  it('prints the message and sets a non-zero exit code', () => {
    reportError(new Error('boom'), {});
    expect(errorStub.firstCall.args[0]).to.contain('boom');
    expect(process.exitCode).to.equal(1);
  });

  it('prints the stack when debug is on', () => {
    const err = new Error('boom');
    err.stack = 'STACK-TRACE';
    reportError(err, { debug: true });
    expect(errorStub.firstCall.args[0]).to.contain('STACK-TRACE');
    expect(process.exitCode).to.equal(1);
  });

});

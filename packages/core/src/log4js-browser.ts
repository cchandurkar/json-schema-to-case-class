/**
 * Browser replacement for `log4js` (wired through the `browser` field in package.json).
 * log4js depends on Node-only modules (fs, net, path...) and can't be bundled for the web.
 * Only the tiny part of its API used by this library is provided.
 */

const levels = ['all', 'trace', 'debug', 'info', 'warn', 'error', 'fatal', 'off'];

class Logger {

  level: string = 'info';
  private category: string;

  constructor (category: string) {
    this.category = category;
  }

  private log (level: string, consoleFn: 'debug' | 'info' | 'warn' | 'error', args: any[]): void {
    if (levels.indexOf(level) >= levels.indexOf(this.level.toLowerCase()) && this.level !== 'off') {
      console[consoleFn](`[${level.toUpperCase()}] ${this.category} -`, ...args);
    }
  }

  debug (...args: any[]): void { this.log('debug', 'debug', args); }
  info (...args: any[]): void { this.log('info', 'info', args); }
  warn (...args: any[]): void { this.log('warn', 'warn', args); }
  error (...args: any[]): void { this.log('error', 'error', args); }

}

const getLogger = (category: string = 'default'): Logger => new Logger(category);

export { getLogger };
export default { getLogger };

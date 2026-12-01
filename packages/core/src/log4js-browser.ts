/** Stand-in for `log4js` in browsers (via the `browser` field in package.json), which can't bundle its Node-only modules. */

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

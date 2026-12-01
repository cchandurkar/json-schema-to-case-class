/** Number of `case class` definitions in generated Scala. */
export const countClasses = (scala: string): number => (scala.match(/^\s*case class /gm) ?? []).length;

/** Number of lines in generated Scala (zero for no output). */
export const countLines = (scala: string): number => (scala === '' ? 0 : scala.split('\n').length);

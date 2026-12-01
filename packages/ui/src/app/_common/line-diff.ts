/** More than this share of changed lines means the whole text was replaced, not edited. */
const REPLACEMENT_THRESHOLD = 0.6;

/**
 * Zero-based rows of `next` that have no counterpart in `previous` (compared as a multiset of lines).
 * Returns nothing when there is no previous text or when most of the text changed, so that only
 * an edit, such as flipping an option, is highlighted and a wholesale replacement is not.
 */
export function changedRows(previous: string, next: string): number[] {
  if (previous.trim() === '' || next.trim() === '') {
    return [];
  }
  const remaining = new Map<string, number>();
  for (const line of previous.split('\n')) {
    remaining.set(line, (remaining.get(line) ?? 0) + 1);
  }
  const rows: number[] = [];
  const lines = next.split('\n');
  lines.forEach((line, row) => {
    const count = remaining.get(line) ?? 0;
    if (count > 0) {
      remaining.set(line, count - 1);
    } else if (line.trim() !== '') {
      rows.push(row);
    }
  });
  return rows.length / lines.length > REPLACEMENT_THRESHOLD ? [] : rows;
}

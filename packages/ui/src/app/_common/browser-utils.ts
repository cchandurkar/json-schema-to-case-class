/** Copies text to the clipboard. Resolves to `false` when the browser refuses. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Downloads text as a file through a temporary object URL. */
export function downloadTextFile(doc: Document, fileName: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
  const link = doc.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

/** Converts leading groups of four spaces into tabs, so pasted code follows tab-indented Scala style. */
export function indentWithTabs(text: string): string {
  return text.replace(/^( {4})+/gm, indent => '\t'.repeat(indent.length / 4));
}

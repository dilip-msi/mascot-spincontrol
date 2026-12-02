/** A run of text, optionally bold. */
export type TextRun = { text: string; bold: boolean };

/**
 * Splits plain text with `**bold**` markers into runs, for short CMS texts such
 * as blog excerpts. Anything else (including a lone `**`) is kept as typed.
 *
 *   parseBold("**Introduction** - I am happy")
 *   → [{ text: "Introduction", bold: true }, { text: " - I am happy", bold: false }]
 */
export function parseBold(input: string): TextRun[] {
  const runs: TextRun[] = [];
  const pattern = /\*\*(.+?)\*\*/g;
  let last = 0;
  for (const match of input.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > last) runs.push({ text: input.slice(last, start), bold: false });
    runs.push({ text: match[1], bold: true });
    last = start + match[0].length;
  }
  if (last < input.length) runs.push({ text: input.slice(last), bold: false });
  return runs;
}

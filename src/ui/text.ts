export function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

export interface TextRun {
  readonly text: string;
  readonly strong: boolean;
}

// Splits the text around the phrases, found in order, so that the page can
// show them in bold. The runs join back to the same text.
export function emphasize(text: string, phrases: readonly string[]): TextRun[] {
  const runs: TextRun[] = [];
  let rest = text;
  for (const phrase of phrases) {
    const index = phrase === "" ? -1 : rest.indexOf(phrase);
    if (index === -1) {
      continue;
    }
    if (index > 0) {
      runs.push({ text: rest.slice(0, index), strong: false });
    }
    runs.push({ text: phrase, strong: true });
    rest = rest.slice(index + phrase.length);
  }
  if (rest !== "") {
    runs.push({ text: rest, strong: false });
  }
  return runs;
}

// The words after the number of a count sentence, as "incidents in 365 days."
// for "309 incidents in 365 days.".
export function countWords(sentence: string, count: number): string {
  const prefix = `${count} `;
  return sentence.startsWith(prefix) ? sentence.slice(prefix.length) : sentence;
}

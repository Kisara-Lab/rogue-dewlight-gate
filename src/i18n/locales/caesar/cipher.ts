/** One forward rotation of the English alphabet, preserving case. */
export function caesar6(text: string): string {
  return text.replace(/[A-Za-z]/g, (letter) => {
    const code = letter.charCodeAt(0);
    const base = code < 97 ? 65 : 97;
    return String.fromCharCode(base + ((code - base + 6) % 26));
  });
}

// Keep template syntax, markup, and the names of real controls intact.
// A in "A Fair Duel" and Enter in "Enter the gate" are ordinary English.
const tokens = /\{\{term:[a-z0-9-]+\}\}|\{\w+\}|<\/?[a-zA-Z][^>]*>|[A-Za-z]+/g;
const keyNames =
  /^(?:[BCDEFHQRSTVY]|LMB|RMB|Shift|SHIFT|Space|SPACE|Tab|TAB|Esc|ESC)$/;
export function cipherDisplayText(source: string): string {
  return source.replace(tokens, (word, offset) => {
    if (word[0] === "{" || word[0] === "<" || keyNames.test(word)) return word;
    if (
      word === "A" &&
      (/^A\s*\/\s*[DB]\b/.test(source.slice(offset)) ||
        /\b(?:Slot|Rank|Grade) $/.test(source.slice(0, offset)))
    )
      return word;
    if (
      word === "Enter" &&
      /(?:Space\s*\/\s*|Press )$/.test(source.slice(0, offset))
    )
      return word;
    return caesar6(word);
  });
}

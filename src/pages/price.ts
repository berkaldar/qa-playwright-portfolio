/** Reads the first money amount in a label such as "$29.99" or "Total: $32.39". */
export function parsePrice(text: string): number {
  const match = /\$(\d+(?:\.\d{1,2})?)/.exec(text);
  if (!match?.[1]) {
    throw new Error(`No price found in "${text}"`);
  }
  return Number(match[1]);
}

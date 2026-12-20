// Use for mandatory entries in a chart, animation or input sequence.
// Lookahead and lookbehind at the ends of the route are intentionally optional.
export function atIndex<T>(items: ArrayLike<T>, index: number): T {
  const value = items[index];
  if (value === undefined)
    throw new RangeError(`Missing entry at index ${index} (length ${items.length})`);
  return value;
}

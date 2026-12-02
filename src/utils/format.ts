/** "Sauce Labs Backpack" -> "sauce-labs-backpack" (matches the app's data-test ids). */
export const toSlug = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9.()]+/g, '-')
    .replace(/^-|-$/g, '');

/** "$29.99", "Item total: $29.99", "Tax: $2.40" -> 29.99 */
export const parsePrice = (text: string): number => {
  const match = text.match(/\$?(\d+(?:\.\d+)?)/);
  if (!match) throw new Error(`No price found in "${text}"`);
  return Number(match[1]);
};

export const roundMoney = (value: number): number => Math.round(value * 100) / 100;

export const sortedCopy = <T>(values: T[], compare?: (a: T, b: T) => number): T[] =>
  [...values].sort(compare);

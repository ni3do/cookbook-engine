const GLYPHS: Record<string, number> = {
  '¼': 1 / 4,
  '½': 1 / 2,
  '¾': 3 / 4,
  '⅓': 1 / 3,
  '⅔': 2 / 3,
  '⅛': 1 / 8,
  '⅜': 3 / 8,
  '⅝': 5 / 8,
  '⅞': 7 / 8,
};
const GLYPH = `[${Object.keys(GLYPHS).join('')}]`;
const NUMBER = `(?:\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+\\s*${GLYPH}|${GLYPH}|\\d+(?:[.,]\\d+)?)`;
const AMOUNT = new RegExp(
  `^(${NUMBER})(?:(\\s*(?:-|–|to)\\s*)(${NUMBER}))?(.*)$`
);
const UNITS =
  'kg|g|mg|ml|cl|dl|l|tsp|tbsp|teaspoons?|tablespoons?|cups?|oz|lbs?';
const BARE_AMOUNT = new RegExp(
  `^(${NUMBER}(?:\\s*(?:-|–|to)\\s*${NUMBER})?(?:\\s*(?:${UNITS})(?![\\p{L}]))?)(?=\\s)`,
  'iu'
);

function toNumber(text: string): number {
  let total = 0;
  const plain = text.replace(new RegExp(GLYPH, 'g'), (glyph) => {
    total += GLYPHS[glyph];
    return ' ';
  });
  for (const token of plain.trim().split(/\s+/).filter(Boolean)) {
    const [top, bottom] = token.split('/');
    total += bottom
      ? Number(top) / Number(bottom)
      : Number(top.replace(',', '.'));
  }
  return total;
}

function format(value: number, unit: string): string {
  const metric = /^\s*(?:kg|g|mg|ml|cl|dl|l)\b/i.test(unit);
  if (value >= 20) return String(Math.round(value));
  const whole = Math.floor(value + 0.02);
  const rest = value - whole;
  if (Math.abs(rest) <= 0.02 && whole > 0) return String(whole);
  const glyph = Object.entries(GLYPHS).find(
    ([, fraction]) => Math.abs(rest - fraction) < 0.02
  );
  if (glyph && !metric) return `${whole || ''}${glyph[0]}`;
  return String(Number(value.toPrecision(2)));
}

/** Scale "400g", "1½ tbsp", "1/2 cup" or "4 to 6". Other text is unchanged. */
export function scaleAmount(amount: string, ratio: number): string {
  const match = ratio === 1 ? null : amount.match(AMOUNT);
  if (!match) return amount;
  const [, low, separator, high, unit] = match;
  const range = high ? separator + format(toNumber(high) * ratio, unit) : '';
  return format(toNumber(low) * ratio, unit) + range + unit;
}

/** Put a leading amount in backticks if the author left them out. */
export function markLeadingAmount(ingredient: string): string {
  const text = ingredient.replace(/^`(\d+)`( to |–|-)(\d+)(?=\s)/, '$1$2$3');
  return text.replace(BARE_AMOUNT, '`$1`');
}

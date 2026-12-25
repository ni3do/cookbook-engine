import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseRecipeContent } from './parseRecipeContent';
import { buildWorksheet } from './recipeWorksheet';
import { markLeadingAmount, scaleAmount } from './scaleAmount';

const PARTS = `## Ingredients

## Marinade

- \`2 tbsp\` soy sauce

## Tzatziki

- \`1\` cucumber

## Steps

## Marinate Chicken

1. Mix everything.

## Make Tzatziki

1. Grate it.

## Notes

- Rest it well.
`;

describe('recipe with several parts', () => {
  const sections = parseRecipeContent(PARTS);

  it('keeps steps under their own headings and notes out of ingredients', () => {
    assert.deepEqual(
      sections.map((s) => [s.type, s.heading]),
      [
        ['ingredients', 'Marinade'],
        ['ingredients', 'Tzatziki'],
        ['steps', 'Marinate Chicken'],
        ['steps', 'Make Tzatziki'],
        ['notes', 'Notes'],
      ]
    );
  });

  it('puts each ingredient group beside its part', () => {
    const { parts, unplaced } = buildWorksheet(sections);
    assert.deepEqual(
      parts.map((p) => p.rows[0].ingredients.map((i) => i.raw)),
      [['`2 tbsp` soy sauce'], ['`1` cucumber']]
    );
    assert.deepEqual(unplaced, []);
  });

  it('names generic sections after the empty heading above them', () => {
    const parsed = parseRecipeContent(
      '## Poolish\n\n## Ingredients\n\n- `5g` yeast\n\n## Steps\n\n1. Mix.\n'
    );
    assert.deepEqual(
      parsed.map((s) => s.heading),
      ['Poolish', 'Poolish']
    );
  });
});

describe('recipe with one step list', () => {
  it('lists an ingredient at first use and reports the unmentioned ones', () => {
    const { parts, unplaced } = buildWorksheet(
      parseRecipeContent(
        '## Ingredients\n\n- `1` onion\n- `5g` nutmeg\n\n## Steps\n\n1. Chop the onion.\n2. Fry the onion.\n'
      )
    );
    assert.deepEqual(
      parts[0].rows.map((r) => r.ingredients.map((i) => i.raw)),
      [['`1` onion'], []]
    );
    assert.deepEqual(
      unplaced.map((i) => i.raw),
      ['`5g` nutmeg']
    );
  });
});

describe('amounts', () => {
  it('scales fractions, ranges and units', () => {
    assert.equal(scaleAmount('1½ tbsp', 2), '3 tbsp');
    assert.equal(scaleAmount('1 1/2 tsp', 2), '3 tsp');
    assert.equal(scaleAmount('4 to 6', 2), '8 to 12');
    assert.equal(scaleAmount('5g', 1 / 3), '1.7g');
    assert.equal(scaleAmount('a pinch', 2), 'a pinch');
    assert.equal(scaleAmount('1/2 cup', 1), '1/2 cup');
  });

  it('marks amounts the author left bare', () => {
    assert.equal(markLeadingAmount('1½ tbsp oregano'), '`1½ tbsp` oregano');
    assert.equal(markLeadingAmount('1L cream'), '`1L` cream');
    assert.equal(markLeadingAmount('`4` to 6 pitas'), '`4 to 6` pitas');
    assert.equal(markLeadingAmount('`5g` salt'), '`5g` salt');
  });
});

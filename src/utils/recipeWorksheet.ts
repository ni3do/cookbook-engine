import {
  matchStepIngredients,
  type IndexedIngredient,
} from './cookModeIngredients';
import { isGenericHeading, type RecipeSection } from './parseRecipeContent';

type WorksheetIngredient = Pick<
  IndexedIngredient,
  'raw' | 'sectionIndex' | 'itemIndex'
>;

export interface WorksheetRow {
  ingredients: WorksheetIngredient[];
  steps: string[];
  /** Number of the first step in this row, counted within its part. */
  start: number;
}

export interface WorksheetPart {
  heading?: string;
  rows: WorksheetRow[];
}

export interface Worksheet {
  parts: WorksheetPart[];
  /** Ingredients no step claims. Shown up front so none go missing. */
  unplaced: WorksheetIngredient[];
}

const FILLER = new Set(['step', 'with', 'from', 'make', 'prepare', 'serve']);

function stems(heading: string): string[] {
  return heading
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .filter((word) => word.length >= 4 && !FILLER.has(word))
    .map((word) => word.slice(0, 5));
}

function indexOfBest(scores: number[]): number {
  const best = Math.max(...scores);
  return best > 0 ? scores.indexOf(best) : -1;
}

/** Find the step group an ingredient group belongs to, by name then content. */
function findPart(section: RecipeSection, parts: RecipeSection[]): number {
  const wanted = stems(section.heading);
  const byName = indexOfBest(
    parts.map(
      (part) => stems(part.heading).filter((s) => wanted.includes(s)).length
    )
  );
  if (byName !== -1) return byName;
  return indexOfBest(
    parts.map(
      (part) => matchStepIngredients(part.items.join(' '), [section]).length
    )
  );
}

function displayHeading(heading: string): string | undefined {
  if (isGenericHeading(heading)) return undefined;
  return heading.replace(/^step \d+:\s*/i, '');
}

/**
 * Lay a recipe out as ingredients beside the steps that use them.
 *
 * Recipes with several ingredient groups and several step groups get one row
 * per part. All others get one row per step, listing each ingredient where it
 * is first used.
 */
export function buildWorksheet(sections: RecipeSection[]): Worksheet {
  const groups = sections.filter((s) => s.type === 'ingredients');
  const parts = sections.filter((s) => s.type === 'steps');
  const all = groups.flatMap((group, sectionIndex) =>
    group.items.map((raw, itemIndex) => ({ raw, sectionIndex, itemIndex }))
  );
  const placed = new Set<string>();
  const place = (items: WorksheetIngredient[]) =>
    items.filter((item) => {
      const key = `${item.sectionIndex}-${item.itemIndex}`;
      if (placed.has(key)) return false;
      placed.add(key);
      return true;
    });

  const byPart = groups.length > 1 && parts.length > 1;
  const owners = byPart ? groups.map((group) => findPart(group, parts)) : [];

  const laidOut = parts.map((part, partIndex) => ({
    heading: displayHeading(part.heading),
    rows: byPart
      ? [
          {
            ingredients: place(
              all.filter((item) => owners[item.sectionIndex] === partIndex)
            ),
            steps: part.items,
            start: 1,
          },
        ]
      : part.items.map((step, index) => ({
          ingredients: place(matchStepIngredients(step, groups)),
          steps: [step],
          start: index + 1,
        })),
  }));

  return { parts: laidOut, unplaced: place(all) };
}

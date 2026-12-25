import { markLeadingAmount } from './scaleAmount';

export interface RecipeSection {
  type: 'ingredients' | 'steps' | 'notes';
  heading: string;
  items: string[];
}

const INGREDIENT_HEADINGS = new Set(['ingredients', 'ingredient']);
const STEP_HEADINGS = new Set([
  'steps',
  'instructions',
  'directions',
  'method',
]);
const NOTE_HEADINGS = new Set(['notes', 'note', 'tips', 'tip']);

/** True for "Ingredients", "Steps" and friends, which name no part of the dish. */
export function isGenericHeading(heading: string): boolean {
  const key = heading.toLowerCase().trim();
  return INGREDIENT_HEADINGS.has(key) || STEP_HEADINGS.has(key);
}

function listItems(body: string, marker: RegExp): string[] {
  return body
    .split('\n')
    .filter((line) => marker.test(line))
    .map((line) => line.replace(marker, '').trim());
}

/**
 * Split a recipe markdown body into ingredient groups, step groups and notes.
 *
 * A section's list decides its type: numbered lists are steps, bullets are
 * ingredients. That keeps steps split over several headings ("Make Tzatziki",
 * "Cook Chicken"). A heading with no list of its own ("## Poolish") names the
 * generic "Ingredients" and "Steps" sections that follow it.
 */
export function parseRecipeContent(content: string): RecipeSection[] {
  const sections: RecipeSection[] = [];
  let part: string | undefined;

  for (const chunk of content.split(/^## /m).slice(1)) {
    const [first, ...rest] = chunk.split('\n');
    const heading = first.trim();
    const key = heading.toLowerCase();
    const body = rest.join('\n');
    const generic = isGenericHeading(heading);

    if (!body.trim()) {
      if (!generic) part = heading;
      continue;
    }
    if (!generic) part = undefined;
    const name = generic && part ? part : heading;

    const numbered = listItems(body, /^\d+\.\s+/);
    if (NOTE_HEADINGS.has(key)) {
      const items = listItems(body, /^\s*[-*]\s+/);
      sections.push({
        type: 'notes',
        heading,
        items: items.length > 0 ? items : [body.trim()],
      });
    } else if (numbered.length > 0) {
      sections.push({ type: 'steps', heading: name, items: numbered });
    } else if (!STEP_HEADINGS.has(key)) {
      for (const group of body.split(/^(?=### )/m)) {
        const items = listItems(group, /^\s*[-*]\s+/);
        if (items.length === 0) continue;
        const sub = group.match(/^### (.+)/);
        sections.push({
          type: 'ingredients',
          heading: sub ? sub[1].trim() : name,
          items: items.map(markLeadingAmount),
        });
      }
    }
  }

  return sections;
}

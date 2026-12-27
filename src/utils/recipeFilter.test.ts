import assert from 'node:assert/strict';
import { it } from 'node:test';
import {
  matchesFilter,
  parseFilterParams,
  serializeFilterParams,
} from './recipeFilter';

const recipe = {
  title: 'Chicken Rice Bowls',
  ingredients: 'chicken thighs jasmine rice',
  tags: ['chicken', 'meal-prep'],
  author: 'Jonas',
};
const none = { query: '', tags: [], author: null };

it('shows everything without filters', () => {
  assert.equal(matchesFilter(recipe, none), true);
});

it('needs every selected tag', () => {
  const tags = ['chicken', 'meal-prep'];
  assert.equal(matchesFilter(recipe, { ...none, tags }), true);
  assert.equal(
    matchesFilter(recipe, { ...none, tags: [...tags, 'soup'] }),
    false
  );
});

it('combines author, tags and search', () => {
  const state = { query: ' JASMINE ', tags: ['chicken'], author: 'jonas' };
  assert.equal(matchesFilter(recipe, state), true);
  assert.equal(matchesFilter(recipe, { ...state, author: 'Simon' }), false);
  assert.equal(matchesFilter(recipe, { ...state, query: 'tofu' }), false);
});

it('keeps filters in a link', () => {
  const state = {
    query: 'rice & peas',
    tags: ['meal-prep', 'chicken'],
    author: 'Rüdy',
  };
  const link = serializeFilterParams(state);
  assert.match(link, /tags=meal-prep,chicken/);
  assert.deepEqual(parseFilterParams(link), state);
  assert.equal(serializeFilterParams(none), '');
});

it('ignores empty and repeated tags in a link', () => {
  assert.deepEqual(parseFilterParams('?tags=soup,,soup, ').tags, ['soup']);
});

import assert from 'node:assert/strict';
import { it } from 'node:test';
import { clockTime, formatLead } from './timeline';

it('formats lead times', () => {
  assert.equal(formatLead(45), '45 min');
  assert.equal(formatLead(155), '2 h 35 min');
  assert.equal(formatLead(1440), '1 day');
  assert.equal(formatLead(2040), '1 day 10 h');
});

it('counts back from the meal, across midnight', () => {
  assert.equal(clockTime('19:00', 155), '16:25');
  assert.equal(clockTime('19:00', 1140), '00:00');
  assert.equal(clockTime('19:00', 1260), '22:00 the day before');
  assert.equal(clockTime('01:00', 2040), '15:00, 2 days before');
});

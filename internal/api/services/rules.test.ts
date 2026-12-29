import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyBreach } from './rules.service.js';

const t = { target_min_c: '2', target_max_c: '8', freeze_sensitive: true };

test('open door does not hide a high temperature', () => {
  assert.deepEqual(classifyBreach(1, 20, t), { isBreach: true, status: 'LATCHED', cause: 'TEMP_HIGH' });
});
test('open door in range is only a warning', () => {
  assert.equal(classifyBreach(1, 5, t).status, 'WARNING');
});
test('normal reading is not a breach', () => {
  assert.equal(classifyBreach(0, 5, t).isBreach, false);
});

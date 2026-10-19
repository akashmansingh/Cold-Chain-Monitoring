import { it, test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { formatRelativeAge } from './formatRelativeAge.js';

describe('formatRelativeAge', () => {
  it('formats recent timestamps in seconds or minutes', () => {
    const now = 1700000000000;
    assert.equal(formatRelativeAge(new Date(now - 30_000).toISOString(), now), '30 sec ago');
    assert.equal(formatRelativeAge(new Date(now - 120_000).toISOString(), now), '2 min ago');
    assert.equal(formatRelativeAge(new Date(now - 7200_000).toISOString(), now), '2 hr ago');
    assert.equal(formatRelativeAge(new Date(now - 86400_000).toISOString(), now), '1 d ago');
  });

  it('handles "Just now" for under 5 seconds', () => {
    const now = 1700000000000;
    assert.equal(formatRelativeAge(new Date(now - 2_000).toISOString(), now), 'Just now');
  });

  it('handles null or empty date safely', () => {
    assert.equal(formatRelativeAge(null), 'Never');
    assert.equal(formatRelativeAge(undefined), 'Never');
    assert.equal(formatRelativeAge(''), 'Never');
    assert.equal(formatRelativeAge('invalid-date'), 'Never');
  });
});

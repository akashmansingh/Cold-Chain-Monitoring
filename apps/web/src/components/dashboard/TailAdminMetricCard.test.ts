import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { formatMetricDelta, getMetricDeltaTone } from './TailAdminMetricCard.js';

describe('TailAdminMetricCard helpers', () => {
  it('formats positive delta values with plus sign', () => {
    assert.equal(formatMetricDelta('20%'), '+20%');
    assert.equal(formatMetricDelta('+10%'), '+10%');
  });

  it('formats text deltas without modifying existing text', () => {
    assert.equal(formatMetricDelta('On-route'), 'On-route');
    assert.equal(formatMetricDelta('Stable'), 'Stable');
    assert.equal(formatMetricDelta('Needs Attention'), 'Needs Attention');
  });

  it('maps delta tone correctly', () => {
    assert.equal(getMetricDeltaTone('positive'), 'delta-positive');
    assert.equal(getMetricDeltaTone('attention'), 'delta-attention');
    assert.equal(getMetricDeltaTone('neutral'), 'delta-neutral');
  });
});

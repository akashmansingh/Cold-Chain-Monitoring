import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatTrackingId, getTimelineStepState } from './TrackingDeliveryCard.js';

describe('TrackingDeliveryCard helpers', () => {
  it('formats tracking ID with leading hash symbol', () => {
    assert.equal(formatTrackingId('28745-72809bjk'), '#28745-72809bjk');
    assert.equal(formatTrackingId('#28745-72809bjk'), '#28745-72809bjk');
  });

  it('evaluates timeline step state accurately', () => {
    assert.equal(getTimelineStepState('completed'), 'step-completed');
    assert.equal(getTimelineStepState('active'), 'step-active');
    assert.equal(getTimelineStepState('pending'), 'step-pending');
  });
});

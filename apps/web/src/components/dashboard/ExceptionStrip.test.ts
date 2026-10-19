import { it, describe } from 'node:test';
import assert from 'node:assert/strict';
import { getExceptionSummary } from './ExceptionStrip.js';

describe('getExceptionSummary', () => {
  it('returns critical message when excursions exist', () => {
    const summary = getExceptionSummary({
      outOfRangeCount: 2,
      offlineCount: 0,
      totalCount: 4,
      error: null
    });
    assert.equal(summary.severity, 'critical');
    assert.equal(summary.badge, 'CRITICAL EXCURSION');
    assert.match(summary.message, /2 of 4 monitored units are out of safe temperature range/);
  });

  it('returns communications attention when unverified offline units exist', () => {
    const summary = getExceptionSummary({
      outOfRangeCount: 0,
      offlineCount: 1,
      totalCount: 4,
      error: null
    });
    assert.equal(summary.severity, 'warning');
    assert.equal(summary.badge, 'COMMUNICATIONS ATTENTION');
    assert.match(summary.message, /1 unit cannot be verified because telemetry is offline/);
  });

  it('returns verified normal only when zero excursions and zero offline units exist', () => {
    const summary = getExceptionSummary({
      outOfRangeCount: 0,
      offlineCount: 0,
      totalCount: 4,
      error: null
    });
    assert.equal(summary.severity, 'success');
    assert.equal(summary.badge, 'FLEET NORMAL');
    assert.match(summary.message, /All 4 monitored units have fresh readings within configured limits/);
  });

  it('prioritizes system error when telemetry fetch fails', () => {
    const summary = getExceptionSummary({
      outOfRangeCount: 0,
      offlineCount: 0,
      totalCount: 0,
      error: 'Network connection lost'
    });
    assert.equal(summary.severity, 'error');
    assert.equal(summary.badge, 'SYSTEM ERROR');
  });
});

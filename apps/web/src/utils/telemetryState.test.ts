import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { determineTelemetryState } from './telemetryState.js';

describe('determineTelemetryState', () => {
  const target = { targetMinC: 2, targetMaxC: 8 };

  test('identifies fresh in-range reading', () => {
    const now = Date.now();
    const result = determineTelemetryState({
      temperatureC: 4.5,
      recordedAt: new Date(now - 60_000).toISOString(),
      isNodeOnline: true,
      target,
      now
    });
    assert.equal(result.state, 'fresh_in_range');
    assert.equal(result.isSafeToDisplay, true);
    assert.equal(result.severity, 'healthy');
    assert.equal(result.temperatureDisplay, '4.5°C');
  });

  test('identifies fresh out-of-range warning reading', () => {
    const now = Date.now();
    const result = determineTelemetryState({
      temperatureC: 9.2,
      recordedAt: new Date(now - 60_000).toISOString(),
      isNodeOnline: true,
      target,
      now
    });
    assert.equal(result.state, 'fresh_out_of_range');
    assert.equal(result.severity, 'warning');
    assert.equal(result.temperatureDisplay, '9.2°C');
  });

  test('identifies fresh out-of-range critical reading', () => {
    const now = Date.now();
    const result = determineTelemetryState({
      temperatureC: 11.5,
      recordedAt: new Date(now - 60_000).toISOString(),
      isNodeOnline: true,
      target,
      now
    });
    assert.equal(result.state, 'fresh_out_of_range');
    assert.equal(result.severity, 'critical');
    assert.equal(result.temperatureDisplay, '11.5°C');
  });

  test('identifies stale reading (>10 mins old)', () => {
    const now = Date.now();
    const result = determineTelemetryState({
      temperatureC: 4.5,
      recordedAt: new Date(now - 700_000).toISOString(),
      isNodeOnline: true,
      target,
      now
    });
    assert.equal(result.state, 'stale');
    assert.equal(result.isSafeToDisplay, false);
    assert.equal(result.label, 'Stale telemetry');
  });

  test('never substitutes 0 for offline node with null temperature', () => {
    const result = determineTelemetryState({
      temperatureC: null,
      recordedAt: null,
      isNodeOnline: false,
      target
    });
    assert.equal(result.state, 'offline');
    assert.equal(result.temperatureDisplay, '--.-°C');
    assert.equal(result.isSafeToDisplay, false);
  });

  test('distinguishes offline node with last-known temperature', () => {
    const now = Date.now();
    const result = determineTelemetryState({
      temperatureC: 5.1,
      recordedAt: new Date(now - 900_000).toISOString(),
      isNodeOnline: false,
      target,
      now
    });
    assert.equal(result.state, 'offline');
    assert.equal(result.temperatureDisplay, '5.1°C (last known)');
    assert.equal(result.isSafeToDisplay, false);
  });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { isStaleReading } from './sequence.js';

const last = { seq: 500, recorded_at: '2026-01-01T10:00:00Z' };

test('accepts a restarted counter with a newer timestamp', () => {
  assert.equal(isStaleReading({ seq: 0, flags: 0, recordedAt: '2026-01-01T10:05:00Z' }, last), false);
});
test('accepts a flagged reboot without a timestamp', () => {
  assert.equal(isStaleReading({ seq: 0, flags: 16 }, last), false);
});
test('rejects a resend', () => {
  assert.equal(isStaleReading({ seq: 500, flags: 0, recordedAt: last.recorded_at }, last), true);
  assert.equal(isStaleReading({ seq: 500, flags: 16 }, last), true);
});

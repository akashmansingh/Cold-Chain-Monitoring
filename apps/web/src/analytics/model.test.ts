import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { excursions, stats, type Bucket, type Unit } from './model.js';

const bucket = (temp: number, high = 0): Bucket => ({
  n: 10, low: 0, high, min: temp, max: temp, mean: temp, humidity: 50, arrhenius: 10 * Math.exp(-10000 / (temp + 273.15))
});
const unit = (buckets: (Bucket | null)[]): Unit => ({
  id: 'u', name: 'U', location: 'Depot', targetMinC: 2, targetMaxC: 8, lastTempC: null, lastSeenAt: null, buckets
});

describe('analytics model', () => {
  it('does not count gaps as in range', () => {
    const s = stats([unit([bucket(5), null, null, bucket(9, 10)])]);
    assert.equal(s.inRange, 0.5);
    assert.equal(s.coverage, 0.5);
  });

  it('reports no in-range share without readings', () => {
    const s = stats([unit([null, null])]);
    assert.equal(s.inRange, null);
    assert.equal(s.mkt, null);
  });

  it('gives MKT equal to the temperature when it is constant', () => {
    assert.ok(Math.abs(stats([unit([bucket(5), bucket(5)])]).mkt! - 5) < 1e-6);
  });

  it('splits excursions at gaps and keeps one still open at the end', () => {
    const found = excursions(unit([bucket(9, 1), null, bucket(10, 1), bucket(11, 1)]));
    assert.deepEqual(found.map(e => [e.from, e.to, e.peak]), [[0, 1, 9], [2, 4, 11]]);
  });
});

import type { Bucket, History, Range, Unit } from './model';

// Illustrative data, shown only when the API cannot be reached or on request. The UI labels it as sample data.
const SHAPE = { '24h': [900, 96, 15], '7d': [7200, 84, 120], '30d': [28800, 90, 480] } as const;

const UNITS = [
  { name: 'Vaccine store A', location: 'Depot', min: 2, max: 8, base: 4.6, humidity: 52 },
  { name: 'Insulin store B', location: 'Refrigerator', min: 2, max: 8, base: 5.8, humidity: 57 },
  { name: 'Biologics cold room', location: 'Depot', min: 2, max: 8, base: 4.1, humidity: 49 },
  { name: 'Reefer truck 42', location: 'In transit', min: 2, max: 8, base: 5.2, humidity: 61 },
  { name: 'Clinical trial fridge', location: 'Refrigerator', min: 2, max: 6, base: 3.9, humidity: 55 },
  { name: 'Transit bag D', location: 'In transit', min: 2, max: 8, base: 4.4, humidity: 58 }
];

export function sampleHistory(range: Range, now = Date.now()): History {
  const [bucketSeconds, count, minutes] = SHAPE[range];
  const end = (Math.floor(now / 1000 / bucketSeconds) + 1) * bucketSeconds;

  const units: Unit[] = UNITS.map((u, k) => {
    const buckets = Array.from({ length: count }, (_, i): Bucket | null => {
      const at = i / count;
      if (k === 5 && (at > 0.94 || (at > 0.3 && at < 0.34))) return null;
      let mean = u.base + Math.sin(i / 5 + k) * 0.55 + Math.sin(i / 1.7 + k * 3) * 0.25;
      if (k === 1 && at > 0.82 && at < 0.9) mean += 3.4;
      if (k === 3 && at > 0.45 && at < 0.5) mean += 3.8;
      if (k === 0 && at > 0.62 && at < 0.65) mean -= 3.2;
      const min = mean - 0.25, max = mean + 0.25;
      const n = minutes;
      const low = min < u.min ? (max < u.min ? n : Math.ceil(n / 2)) : 0;
      const high = max > u.max ? (min > u.max ? n : Math.ceil(n / 2)) : 0;
      return { n, low, high, min, max, mean, humidity: u.humidity + Math.sin(i / 9 + k) * 4, arrhenius: n * Math.exp(-10000 / (mean + 273.15)) };
    });
    const last = [...buckets].reverse().find(Boolean)!;
    return {
      id: `sample-${k}`, name: u.name, location: u.location, targetMinC: u.min, targetMaxC: u.max,
      lastTempC: last.mean,
      lastSeenAt: new Date(now - (k === 5 ? count * 0.06 * bucketSeconds * 1000 : 40_000)).toISOString(),
      buckets
    };
  });

  return { range, bucketSeconds, start: new Date((end - count * bucketSeconds) * 1000).toISOString(), units };
}

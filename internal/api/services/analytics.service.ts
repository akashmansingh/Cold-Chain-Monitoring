import { pool } from '../../database/client.js';

export const RANGES = {
  '24h': { bucketSeconds: 15 * 60, buckets: 96 },
  '7d': { bucketSeconds: 2 * 3600, buckets: 84 },
  '30d': { bucketSeconds: 8 * 3600, buckets: 90 }
} as const;
export type Range = keyof typeof RANGES;

// Aggregated per bucket from raw readings, so short spikes survive in min/max and the out-of-range counts.
export async function analyticsHistory(range: Range) {
  const { bucketSeconds, buckets } = RANGES[range];
  const end = (Math.floor(Date.now() / 1000 / bucketSeconds) + 1) * bucketSeconds;
  const start = end - buckets * bucketSeconds;
  const base = { range, bucketSeconds, start: new Date(start * 1000).toISOString() };
  if (!pool) return { ...base, units: [] };

  const { rows: devices } = await pool.query(`
    SELECT u.id AS unit_id, u.name, u.type, d.id AS device_id,
           COALESCE(p.target_min_c, 2) AS min_c, COALESCE(p.target_max_c, 8) AS max_c,
           t.temp_cK / 100.0 - 273.15 AS last_temp, t.recorded_at AS last_at
    FROM units u
    JOIN device_assignments da ON da.unit_id = u.id AND da.active
    JOIN devices d ON d.id = da.device_id
    LEFT JOIN shipments s ON s.id = da.shipment_id
    LEFT JOIN batches b ON b.id = s.batch_id
    LEFT JOIN products p ON p.id = b.product_id
    LEFT JOIN LATERAL (SELECT temp_cK, recorded_at FROM telemetry WHERE device_id = d.id ORDER BY recorded_at DESC LIMIT 1) t ON true
    ORDER BY u.name, d.id
  `);

  const units = await Promise.all(devices.map(async device => {
    const min = Number(device.min_c);
    const max = Number(device.max_c);
    const { rows } = await pool!.query(`
      SELECT floor((extract(epoch FROM recorded_at) - $2) / $4)::int AS i,
             count(*)::int AS n,
             count(*) FILTER (WHERE round(temp_cK / 100.0 - 273.15, 2) < $5)::int AS low,
             count(*) FILTER (WHERE round(temp_cK / 100.0 - 273.15, 2) > $6)::int AS high,
             min(temp_cK / 100.0 - 273.15) AS min_c,
             max(temp_cK / 100.0 - 273.15) AS max_c,
             avg(temp_cK / 100.0 - 273.15) AS mean_c,
             avg(humidity_rh / 100.0) AS humidity,
             sum(exp(-10000.0 / (temp_cK / 100.0))::float8) AS arrhenius
      FROM telemetry
      WHERE device_id = $1 AND recorded_at >= to_timestamp($2) AND recorded_at < to_timestamp($3)
      GROUP BY i
    `, [device.device_id, start, end, bucketSeconds, min, max]);

    const series = Array.from({ length: buckets }, () => null as null | Record<string, number>);
    for (const r of rows) {
      series[r.i] = {
        n: r.n, low: r.low, high: r.high,
        min: Number(r.min_c), max: Number(r.max_c), mean: Number(r.mean_c),
        humidity: Number(r.humidity), arrhenius: Number(r.arrhenius)
      };
    }

    return {
      id: `${device.unit_id}:${device.device_id}`,
      name: device.name as string,
      location: device.type === 'TRUCK' ? 'In transit' : device.type === 'DEPOT' ? 'Depot' : 'Refrigerator',
      targetMinC: min,
      targetMaxC: max,
      lastTempC: device.last_temp === null ? null : Number(device.last_temp),
      lastSeenAt: device.last_at ? new Date(device.last_at).toISOString() : null,
      buckets: series
    };
  }));

  return { ...base, units };
}

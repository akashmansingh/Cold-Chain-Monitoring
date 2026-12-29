export type Range = '24h' | '7d' | '30d';

export interface Bucket {
  n: number; low: number; high: number;
  min: number; max: number; mean: number;
  humidity: number; arrhenius: number;
}

export interface Unit {
  id: string; name: string; location: string;
  targetMinC: number; targetMaxC: number;
  lastTempC: number | null; lastSeenAt: string | null;
  buckets: (Bucket | null)[];
}

export interface History { range: Range; bucketSeconds: number; start: string; units: Unit[] }

export interface Excursion { unit: Unit; from: number; to: number; kind: 'high' | 'low' | 'both'; peak: number }

export interface Stats {
  readings: number;
  inRange: number | null;   // share of received readings, 0..1
  coverage: number;         // share of time buckets with at least one reading
  min: number | null; max: number | null; mkt: number | null; humidity: number | null;
}

/** Statistics over any set of units. Gaps never count as in range: they only lower coverage. */
export function stats(units: Unit[]): Stats {
  let n = 0, out = 0, covered = 0, total = 0, arrhenius = 0, humidity = 0;
  let min = Infinity, max = -Infinity;
  for (const unit of units) {
    for (const b of unit.buckets) {
      total++;
      if (!b) continue;
      covered++;
      n += b.n;
      out += b.low + b.high;
      arrhenius += b.arrhenius;
      humidity += b.humidity * b.n;
      min = Math.min(min, b.min);
      max = Math.max(max, b.max);
    }
  }
  return {
    readings: n,
    inRange: n ? (n - out) / n : null,
    coverage: total ? covered / total : 0,
    min: n ? min : null,
    max: n ? max : null,
    // Mean kinetic temperature, with ΔH/R = 10 000 K (ΔH = 83.144 kJ/mol).
    mkt: n ? 10000 / -Math.log(arrhenius / n) - 273.15 : null,
    humidity: n ? humidity / n : null
  };
}

/** Consecutive out-of-range buckets. A gap ends the run. `from`/`to` are bucket indexes, `to` exclusive. */
export function excursions(unit: Unit): Excursion[] {
  const found: Excursion[] = [];
  let open: { from: number; low: boolean; high: boolean; min: number; max: number } | null = null;
  [...unit.buckets, null].forEach((b, i) => {
    if (b && (b.low || b.high)) {
      open ??= { from: i, low: false, high: false, min: Infinity, max: -Infinity };
      open.low ||= b.low > 0;
      open.high ||= b.high > 0;
      open.min = Math.min(open.min, b.min);
      open.max = Math.max(open.max, b.max);
    } else if (open) {
      const kind = open.low && open.high ? 'both' : open.high ? 'high' : 'low';
      found.push({ unit, from: open.from, to: i, kind, peak: kind === 'low' ? open.min : open.max });
      open = null;
    }
  });
  return found;
}

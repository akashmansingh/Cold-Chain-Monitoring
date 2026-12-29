import { useEffect, useRef, useState } from 'react';
import { stats, type History, type Unit } from './model';
import { temp, when } from './format';

const H = 300, L = 44, R = 12, T = 12, B = 28;

export function TemperaturePlot({ history, unit }: { history: History; unit: Unit }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  const [at, setAt] = useState<number | null>(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  const s = stats([unit]);
  const low = Math.floor(Math.min(unit.targetMinC, s.min ?? unit.targetMinC) - 1);
  const high = Math.ceil(Math.max(unit.targetMaxC, s.max ?? unit.targetMaxC) + 1);
  const count = unit.buckets.length;
  const x = (i: number) => L + ((i + 0.5) / count) * (width - L - R);
  const y = (v: number) => T + ((high - v) / (high - low)) * (H - T - B);
  const start = Date.parse(history.start);
  const time = (i: number) => when(start + i * history.bucketSeconds * 1000);

  // Split into unbroken runs so the line never bridges missing data.
  const runs: number[][] = [];
  unit.buckets.forEach((b, i) => {
    if (!b) return;
    if (i && unit.buckets[i - 1]) runs[runs.length - 1].push(i);
    else runs.push([i]);
  });
  const line = (run: number[]) => run.map((i, k) => `${k ? 'L' : 'M'}${x(i)} ${y(unit.buckets[i]!.mean)}`).join('');
  const envelope = (run: number[]) =>
    run.map((i, k) => `${k ? 'L' : 'M'}${x(i)} ${y(unit.buckets[i]!.max)}`).join('') +
    [...run].reverse().map(i => `L${x(i)} ${y(unit.buckets[i]!.min)}`).join('') + 'Z';

  const ticks = Array.from({ length: 5 }, (_, i) => low + ((high - low) * i) / 4);
  const hovered = at === null ? null : unit.buckets[at];

  return (
    <section className="panel" aria-labelledby="plot-title">
      <header className="panel-head">
        <div>
          <h2 id="plot-title">{unit.name}</h2>
          <p>Allowed range {unit.targetMinC} to {unit.targetMaxC} °C. Line is the average, shading spans lowest to highest.</p>
        </div>
        <output className="readout">
          {at === null ? `MKT ${temp(s.mkt)}` : `${time(at)}: ${hovered ? `${temp(hovered.mean)} (${temp(hovered.min)} to ${temp(hovered.max)})` : 'no data'}`}
        </output>
      </header>
      <div ref={box}>
        <svg width={width} height={H} role="img"
          aria-label={`${unit.name} temperature, ${s.min === null ? 'no readings' : `between ${temp(s.min)} and ${temp(s.max)}`}`}
          onPointerLeave={() => setAt(null)}
          onPointerMove={e => {
            const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
            setAt(Math.max(0, Math.min(count - 1, Math.floor(((px - L) / (width - L - R)) * count))));
          }}>
          <rect className="allowed" x={L} width={Math.max(0, width - L - R)} y={y(unit.targetMaxC)} height={y(unit.targetMinC) - y(unit.targetMaxC)} />
          {ticks.map(v => (
            <g key={v}>
              <line className="grid" x1={L} x2={width - R} y1={y(v)} y2={y(v)} />
              <text x={L - 10} y={y(v) + 4} textAnchor="end">{+v.toFixed(1)}°</text>
            </g>
          ))}
          {[unit.targetMinC, unit.targetMaxC].map(v => <line key={v} className="limit" x1={L} x2={width - R} y1={y(v)} y2={y(v)} />)}
          {runs.map(run => (
            <g key={`${unit.id}-${history.range}-${run[0]}`} className="run">
              <path className="envelope" d={envelope(run)} />
              <path className="trace" d={line(run)} pathLength={1} />
              {run.length === 1 && <circle className="dot" cx={x(run[0])} cy={y(unit.buckets[run[0]]!.mean)} r="2" />}
            </g>
          ))}
          {at !== null && <line className="cursor" x1={x(at)} x2={x(at)} y1={T} y2={H - B} />}
          {hovered && <circle className="dot" cx={x(at!)} cy={y(hovered.mean)} r="4" />}
          <text x={L} y={H - 8}>{time(0)}</text>
          <text x={width - R} y={H - 8} textAnchor="end">{time(count)}</text>
        </svg>
      </div>
    </section>
  );
}

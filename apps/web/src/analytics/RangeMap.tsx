import { useState } from 'react';
import { stats, type Bucket, type History } from './model';
import { percent, temp, when } from './format';

const kind = (b: Bucket | null) => (!b ? 'none' : b.high && b.low ? 'both' : b.high ? 'high' : b.low ? 'low' : 'ok');
const words = { none: 'No data', both: 'Above and below range', high: 'Above range', low: 'Below range', ok: 'In range' };

export function RangeMap({ history, selected, onSelect }: { history: History; selected: string; onSelect: (id: string) => void }) {
  const [hover, setHover] = useState<string | null>(null);
  const start = Date.parse(history.start);
  const step = history.bucketSeconds * 1000;
  const count = history.units[0].buckets.length;

  return (
    <section className="panel map" aria-labelledby="map-title">
      <header className="panel-head">
        <div>
          <h2 id="map-title">Range history</h2>
          <p>Each block is {history.bucketSeconds < 3600 ? `${history.bucketSeconds / 60} minutes` : `${history.bucketSeconds / 3600} hours`}. Select a unit to chart it.</p>
        </div>
        <ul className="legend">
          {(['ok', 'high', 'low', 'none'] as const).map(k => <li key={k}><i className={`cell ${k}`} />{words[k]}</li>)}
        </ul>
      </header>
      <div className="map-rows" onMouseLeave={() => setHover(null)}>
        {history.units.map(unit => (
          <button key={unit.id} className="map-row" aria-pressed={unit.id === selected} onClick={() => onSelect(unit.id)}>
            <span className="map-name">{unit.name}</span>
            <span className="strip" aria-hidden="true">
              {unit.buckets.map((b, i) => (
                <i key={i} className={`cell ${kind(b)}`}
                  onMouseEnter={() => setHover(`${unit.name}, ${when(start + i * step)}: ${words[kind(b)]}${b ? `, ${temp(b.min)} to ${temp(b.max)}` : ''}`)} />
              ))}
            </span>
            <span className="map-share">{percent(stats([unit]).inRange)}</span>
          </button>
        ))}
      </div>
      <footer className="map-axis">
        <span>{when(start)}</span>
        <span className="map-hover">{hover}</span>
        <span>{when(start + count * step)}</span>
      </footer>
    </section>
  );
}

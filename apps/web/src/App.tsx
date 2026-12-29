import { useEffect, useState, type CSSProperties } from 'react';
import { excursions, stats, type History, type Range } from './analytics/model';
import { useHistory } from './analytics/useHistory';
import type { ThemeChoice } from './analytics/ThemeToggle';
import { Sidebar } from './analytics/Sidebar';
import { RangeMap } from './analytics/RangeMap';
import { TemperaturePlot } from './analytics/TemperaturePlot';
import { duration, percent, temp, when } from './analytics/format';
import { determineTelemetryState } from './utils/telemetryState';
import { formatRelativeAge } from './utils/formatRelativeAge';

const RANGE_LABELS: Record<Range, string> = { '24h': '24 hours', '7d': '7 days', '30d': '30 days' };

const storedTheme = (): ThemeChoice => {
  try {
    const saved = localStorage.getItem('coldchain-theme-v2');
    return saved === 'dark' || saved === 'system' ? saved : 'light';
  }
  catch { return 'light'; }
};

export default function App() {
  const [range, setRange] = useState<Range>('24h');
  const [theme, setTheme] = useState<ThemeChoice>(storedTheme);
  const [picked, setPicked] = useState('');
  const { history, source, showSample } = useHistory(range);

  useEffect(() => {
    try { localStorage.setItem('coldchain-theme-v2', theme); } catch { /* preference only */ }
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      document.documentElement.dataset.theme = theme === 'system' ? (system.matches ? 'dark' : 'light') : theme;
    };
    apply();
    system.addEventListener('change', apply);
    return () => system.removeEventListener('change', apply);
  }, [theme]);

  const excursionCount = history ? history.units.flatMap(excursions).length : null;

  return (
    <div className="shell">
      <Sidebar ready={Boolean(history?.units.length)} excursionCount={excursionCount} theme={theme} onThemeChange={setTheme} />
      <div className="page">
      <header className="top">
        <h1>Cold chain analytics</h1>
        <div className="segmented" role="group" aria-label="Time range"
          style={{ '--active': Object.keys(RANGE_LABELS).indexOf(range) } as CSSProperties}>
          {(Object.keys(RANGE_LABELS) as Range[]).map(r => (
            <button key={r} aria-pressed={r === range} onClick={() => setRange(r)}>{RANGE_LABELS[r]}</button>
          ))}
        </div>
      </header>

      {source === 'sample' && <p className="notice" role="status">Sample data. These units and readings are illustrative, not from your sensors.</p>}
      {source === 'lost' && <p className="notice alert" role="alert">Connection lost. Showing the last readings received; retrying every minute.</p>}

      {!history ? (
        <p className="empty" role="status">Loading readings…</p>
      ) : history.units.length === 0 ? (
        <div className="empty">
          <p>No monitored units yet. Assign a device to a unit and its readings will appear here.</p>
          <button className="button" onClick={showSample}>View sample data</button>
        </div>
      ) : (
        /* The previous window stays on screen, dimmed, while the next one loads. */
        <div className={history.range === range ? 'report' : 'report stale'} aria-busy={history.range !== range}>
          <Report history={history} picked={picked} onPick={setPicked} sample={source === 'sample'} />
        </div>
      )}
      </div>
    </div>
  );
}

function Report({ history, picked, onPick, sample }: { history: History; picked: string; onPick: (id: string) => void; sample: boolean }) {
  const fleet = stats(history.units);
  const events = history.units.flatMap(excursions).sort((a, b) => b.to - a.to);
  const unit = history.units.find(u => u.id === picked) ?? events[0]?.unit ?? history.units[0];
  const start = Date.parse(history.start);
  const step = history.bucketSeconds;

  const now = history.units.map(u => ({
    unit: u,
    stats: stats([u]),
    state: determineTelemetryState({ temperatureC: u.lastTempC, recordedAt: u.lastSeenAt, isNodeOnline: true, target: u })
  }));
  const outNow = now.filter(r => r.state.state === 'fresh_out_of_range').length;
  const unverified = now.filter(r => !r.state.isSafeToDisplay).length;

  const download = () => {
    const rows = [
      ...(sample ? [['SAMPLE DATA - NOT REAL READINGS']] : []),
      ['Unit', 'Window start', 'Window', 'Readings in range %', 'Data coverage %', 'Min C', 'Max C', 'MKT C'],
      ...now.map(({ unit: u, stats: s }) => [u.name, history.start, history.range,
        s.inRange === null ? '' : (s.inRange * 100).toFixed(2), (s.coverage * 100).toFixed(2),
        s.min?.toFixed(2) ?? '', s.max?.toFixed(2) ?? '', s.mkt?.toFixed(2) ?? ''])
    ];
    // Quote every cell and defuse leading formula characters in free-text names.
    const csv = rows.map(row => row.map(c => `"${String(c).replace(/^[=+@]/, "'$&").replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    link.download = `cold-chain-${sample ? 'sample-' : ''}${history.range}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const figures = [
    ['Readings in range', percent(fleet.inRange), `${fleet.readings.toLocaleString()} readings`],
    ['Excursions', String(events.length), outNow ? `${outNow} out of range now` : 'None out of range now'],
    ['Mean kinetic temperature', temp(fleet.mkt), 'All units combined'],
    ['Data coverage', percent(fleet.coverage), unverified ? `${unverified} ${unverified === 1 ? 'unit' : 'units'} not reporting now` : 'All units reporting']
  ];

  return (
    <main>
      <section id="overview">
      <dl className="figures">
        {figures.map(([label, value, note]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd><dd className="note">{note}</dd></div>
        ))}
      </dl>

      <RangeMap history={history} selected={unit.id} onSelect={onPick} />

      </section>

      <div id="temperature">
        <TemperaturePlot history={history} unit={unit} />
      </div>

        <section id="excursions" className="panel events" aria-labelledby="events-title">
          <header className="panel-head"><h2 id="events-title">Excursions</h2></header>
          {events.length === 0 ? <p className="quiet">No out-of-range readings in this window.</p> : (
            <ol>
              {events.map(e => (
                <li key={`${e.unit.id}-${e.from}`}>
                  <button onClick={() => { onPick(e.unit.id); document.getElementById('temperature')?.scrollIntoView(); }}>
                    <i className={`cell ${e.kind}`} />
                    <strong>{e.unit.name}</strong>
                    <span className="peak">{temp(e.peak)}</span>
                    <span>{when(start + e.from * step * 1000)}, within {duration((e.to - e.from) * step)}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </section>

      <section id="units" className="panel" aria-labelledby="units-title">
        <header className="panel-head">
          <h2 id="units-title">Units</h2>
          <button className="button" onClick={download}>Download CSV</button>
        </header>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Unit</th><th>Now</th><th>Status</th><th>In range</th><th>Coverage</th><th>Lowest</th><th>Highest</th><th>MKT</th><th>Humidity</th><th>Last reading</th></tr></thead>
            <tbody>
              {now.map(({ unit: u, stats: s, state }) => (
                <tr key={u.id}>
                  <th scope="row">{u.name}<span>{u.location}</span></th>
                  <td>{state.isSafeToDisplay ? temp(u.lastTempC) : '–'}</td>
                  <td className={`status ${state.severity}`}>{state.label}</td>
                  <td>{percent(s.inRange)}</td>
                  <td>{percent(s.coverage)}</td>
                  <td>{temp(s.min)}</td>
                  <td>{temp(s.max)}</td>
                  <td>{temp(s.mkt)}</td>
                  <td>{s.humidity === null ? '–' : `${s.humidity.toFixed(0)}%`}</td>
                  <td>{formatRelativeAge(u.lastSeenAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

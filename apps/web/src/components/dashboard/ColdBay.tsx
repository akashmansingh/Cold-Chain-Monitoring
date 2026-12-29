import type { CSSProperties } from 'react';
import type { DashboardData } from '../../services/telemetryApi';

const LOW = -5;
const HIGH = 15;
const pct = (t: number) => Math.min(100, Math.max(0, ((t - LOW) / (HIGH - LOW)) * 100));

/** One thermometer per unit, all on the same scale, with its safe band marked. */
export function ColdBay({ readings }: { readings: DashboardData['readings'] }) {
  if (!readings.length) return <p className="bay-empty">No units yet. Register a device to start receiving readings.</p>;
  return (
    <ul className="bay" aria-label="Current temperature by unit">
      {readings.map(({ refrigerator: unit, telemetry }, i) => {
        const t = telemetry.temperatureC;
        const live = unit.status !== 'offline' && t !== null;
        return (
          <li key={unit.id} className={`bay-unit is-${unit.status}`} style={{ '--i': i } as CSSProperties}>
            <div className="bay-tube" aria-hidden="true">
              <span className="bay-band" style={{ bottom: `${pct(unit.targetMinC)}%`, height: `${pct(unit.targetMaxC) - pct(unit.targetMinC)}%` }} />
              {live && <span className="bay-fill" style={{ height: `${pct(t)}%` }} />}
            </div>
            <div>
              <strong className="bay-temp">{live ? `${t.toFixed(1)}°` : 'No signal'}</strong>
              <h3>{unit.name}</h3>
              <p>Safe from {unit.targetMinC} to {unit.targetMaxC} °C</p>
              <p className="bay-status">{unit.status}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

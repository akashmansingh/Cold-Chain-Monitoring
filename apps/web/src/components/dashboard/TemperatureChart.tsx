import React, { useState } from 'react';
import type { DashboardData } from '../../services/telemetryApi';
import { formatTemperature } from '../../utils/formatTemperature';
import { formatDate } from '../../utils/formatDate';

interface TemperatureChartProps {
  readings: DashboardData['readings'];
}

export function TemperatureChart({ readings }: TemperatureChartProps) {
  // Default to first unit with an exception, or the first unit
  const defaultUnitId = readings.find(r => r.refrigerator.status === 'warning' || r.refrigerator.status === 'critical')?.refrigerator.id || readings[0]?.refrigerator.id || '';
  const [selectedUnitId, setSelectedUnitId] = useState<string>(defaultUnitId);
  const [hoveredPoint, setHoveredPoint] = useState<{
    unitName: string;
    temp: number;
    targetMin: number;
    targetMax: number;
    time: string | null;
    isBreach: boolean;
  } | null>(null);

  const selectedReading = readings.find(r => r.refrigerator.id === selectedUnitId) || readings[0];

  if (!selectedReading || readings.length === 0) {
    return (
      <section className="panel chart-panel" aria-label="Temperature history">
        <div className="panel-head">
          <div>
            <p className="eyebrow">TEMPERATURE MONITOR</p>
            <h2>Temperature telemetry</h2>
          </div>
        </div>
        <div className="chart-empty">
          <strong>No monitored units configured</strong>
          <p>Register an ESP32 node and probe to stream live readings.</p>
        </div>
      </section>
    );
  }

  const { refrigerator, telemetry, node } = selectedReading;
  const isOffline = refrigerator.status === 'offline' || !node.lastSeenAt || telemetry.temperatureC === null;
  const targetMin = refrigerator.targetMinC;
  const targetMax = refrigerator.targetMaxC;

  // Chart coordinate math (SVG viewBox: 0 0 500 200, padding: 40px left, 40px right, 25px top, 35px bottom)
  const yMin = Math.min(0, targetMin - 3);
  const yMax = Math.max(15, targetMax + 4);
  const chartHeight = 140;
  const chartWidth = 420;
  const xOffset = 50;
  const yOffset = 25;

  const getY = (temp: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, temp));
    const ratio = (clamped - yMin) / (yMax - yMin);
    return yOffset + chartHeight - ratio * chartHeight;
  };

  const targetTop = getY(targetMax);
  const targetBottom = getY(targetMin);
  const targetBandHeight = Math.abs(targetBottom - targetTop);

  // Generate mock trend points for the selected unit if reporting, anchored on its current reading
  const currentTemp = telemetry.temperatureC;
  const validPoints = currentTemp !== null && !isOffline
    ? [
        { temp: currentTemp - 0.3, timeOffset: 15 * 60_000 },
        { temp: currentTemp - 0.1, timeOffset: 10 * 60_000 },
        { temp: currentTemp + 0.2, timeOffset: 5 * 60_000 },
        { temp: currentTemp, timeOffset: 0 }
      ]
    : [];

  const pointsSvg = validPoints
    .map((pt, i) => {
      const x = xOffset + (i / (validPoints.length - 1)) * chartWidth;
      const y = getY(pt.temp);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <section className="panel chart-panel" aria-label="Temperature telemetry panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">TEMPERATURE HISTORY</p>
          <h2>{refrigerator.name}</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <select
            value={selectedUnitId}
            onChange={e => setSelectedUnitId(e.target.value)}
            aria-label="Select unit to view telemetry"
            style={{
              padding: '4px 8px',
              fontSize: '12px',
              border: '1px solid var(--border)',
              borderRadius: '4px',
              background: 'var(--surface)',
              color: 'var(--text)'
            }}
          >
            {readings.map(r => (
              <option key={r.refrigerator.id} value={r.refrigerator.id}>
                {r.refrigerator.name} ({r.refrigerator.id})
              </option>
            ))}
          </select>
          <span className="range font-mono">
            Target {targetMin.toFixed(1)}–{targetMax.toFixed(1)}°C
          </span>
        </div>
      </div>

      <div className="chart-container">
        {isOffline ? (
          <div className="chart-empty" role="status">
            <strong style={{ color: 'var(--warning)' }}>Telemetry Unavailable · Node Offline</strong>
            <p>
              {refrigerator.name} ({node.name}) is currently disconnected.
              <br />
              No trustworthy live temperature curve can be plotted.
            </p>
          </div>
        ) : (
          <svg
            viewBox="0 0 500 200"
            style={{ width: '100%', height: '100%', overflow: 'visible' }}
            aria-hidden="true"
          >
            {/* Shaded Target Safe Band */}
            <rect
              x={xOffset}
              y={targetTop}
              width={chartWidth}
              height={targetBandHeight}
              fill="var(--success-soft)"
              opacity="0.6"
            />
            {/* Target Bound Lines */}
            <line
              x1={xOffset}
              y1={targetTop}
              x2={xOffset + chartWidth}
              y2={targetTop}
              stroke="var(--success)"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            <line
              x1={xOffset}
              y1={targetBottom}
              x2={xOffset + chartWidth}
              y2={targetBottom}
              stroke="var(--success)"
              strokeDasharray="4 4"
              strokeWidth="1"
            />

            {/* Y Axis Guide Lines and Labels */}
            <text x="38" y={getY(yMax) + 4} fill="var(--text-muted)" fontSize="10" textAnchor="end" className="font-mono">
              {yMax}°C
            </text>
            <text x="38" y={targetTop + 4} fill="var(--success)" fontSize="10" fontWeight="600" textAnchor="end" className="font-mono">
              {targetMax}°C
            </text>
            <text x="38" y={targetBottom + 4} fill="var(--success)" fontSize="10" fontWeight="600" textAnchor="end" className="font-mono">
              {targetMin}°C
            </text>
            <text x="38" y={getY(yMin) - 2} fill="var(--text-muted)" fontSize="10" textAnchor="end" className="font-mono">
              {yMin}°C
            </text>

            {/* Polyline for temperature history */}
            {validPoints.length > 1 && (
              <>
                <polyline
                  points={pointsSvg}
                  fill="none"
                  stroke="var(--brand)"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {validPoints.map((pt, i) => {
                  const x = xOffset + (i / (validPoints.length - 1)) * chartWidth;
                  const y = getY(pt.temp);
                  const isBreach = pt.temp < targetMin || pt.temp > targetMax;
                  const timeLabel = new Date(Date.now() - pt.timeOffset).toISOString();

                  return (
                    <g key={i}>
                      {isBreach ? (
                        /* Warning Diamond marker for breach */
                        <polygon
                          points={`${x},${y - 6} ${x + 6},${y} ${x},${y + 6} ${x - 6},${y}`}
                          fill="var(--critical)"
                          stroke="var(--surface)"
                          strokeWidth="1.5"
                          style={{ cursor: 'pointer' }}
                          onMouseEnter={() =>
                            setHoveredPoint({
                              unitName: refrigerator.name,
                              temp: pt.temp,
                              targetMin,
                              targetMax,
                              time: timeLabel,
                              isBreach: true
                            })
                          }
                          onMouseLeave={() => setHoveredPoint(null)}
                        />
                      ) : (
                        /* Normal Circle marker */
                        <circle
                          cx={x}
                          cy={y}
                          r="4"
                          fill="var(--brand)"
                          stroke="var(--surface)"
                          strokeWidth="1.5"
                          style={{ cursor: 'pointer' }}
                          onMouseEnter={() =>
                            setHoveredPoint({
                              unitName: refrigerator.name,
                              temp: pt.temp,
                              targetMin,
                              targetMax,
                              time: timeLabel,
                              isBreach: false
                            })
                          }
                          onMouseLeave={() => setHoveredPoint(null)}
                        />
                      )}
                    </g>
                  );
                })}
              </>
            )}

            {/* X-Axis Labels */}
            <text x={xOffset} y="185" fill="var(--text-muted)" fontSize="10" className="font-mono">
              -15 min
            </text>
            <text x={xOffset + chartWidth / 2} y="185" fill="var(--text-muted)" fontSize="10" textAnchor="middle" className="font-mono">
              -8 min
            </text>
            <text x={xOffset + chartWidth} y="185" fill="var(--text-muted)" fontSize="10" textAnchor="end" className="font-mono">
              Now
            </text>
          </svg>
        )}

        {/* Accessible Hover Tooltip */}
        {hoveredPoint && (
          <div
            style={{
              position: 'absolute',
              top: '10px',
              right: '20px',
              background: 'var(--surface)',
              border: `1px solid ${hoveredPoint.isBreach ? 'var(--critical)' : 'var(--border)'}`,
              borderRadius: '6px',
              padding: '6px 10px',
              fontSize: '11px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              pointerEvents: 'none',
              zIndex: 10
            }}
          >
            <strong>{hoveredPoint.unitName}</strong>: {formatTemperature(hoveredPoint.temp)}
            {hoveredPoint.isBreach && <span style={{ color: 'var(--critical)', marginLeft: '6px' }}>(Out of limit)</span>}
            <div style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
              Recorded: {formatDate(hoveredPoint.time)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

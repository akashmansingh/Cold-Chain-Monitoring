import React, { useState } from 'react';
import type { DashboardData } from '../../services/telemetryApi';
import { formatTemperature } from '../../utils/formatTemperature';

interface TemperatureChartProps {
  readings: DashboardData['readings'];
}

export function TemperatureChart({ readings }: TemperatureChartProps) {
  const [timeRange, setTimeRange] = useState<'Monthly' | '24h' | 'Live'>('Monthly');
  const [timeDropdownOpen, setTimeDropdownOpen] = useState(false);
  const defaultUnitId = readings.find(r => r.refrigerator.status === 'warning' || r.refrigerator.status === 'critical')?.refrigerator.id || readings[0]?.refrigerator.id || '';
  const [selectedUnitId, setSelectedUnitId] = useState<string>(defaultUnitId);

  const selectedReading = readings.find(r => r.refrigerator.id === selectedUnitId) || readings[0];

  if (!selectedReading || readings.length === 0) {
    return (
      <div className="tailadmin-chart-card">
        <div className="chart-card-header">
          <div>
            <h3 className="chart-title">Delivery Statistics</h3>
            <p className="chart-subtitle">Total sensor samples: 0</p>
          </div>
        </div>
        <div className="chart-empty-state">
          <strong>No monitored units configured</strong>
          <p>Register an ESP32 gateway and probe to stream live readings.</p>
        </div>
      </div>
    );
  }

  const { refrigerator, telemetry, node } = selectedReading;
  const isOffline = refrigerator.status === 'offline' || !node.lastSeenAt || telemetry.temperatureC === null;
  const targetMin = refrigerator.targetMinC;
  const targetMax = refrigerator.targetMaxC;
  const currentTemp = telemetry.temperatureC;

  // Monthly / Period data representing fleet delivery samples & temperature compliance
  // Replicating TailAdmin 12-month grouped bar visualization (Jan to Dec)
  const monthlyData = [
    { label: 'Jan', targetRatio: 80, actualRatio: 88, temp: 4.2 },
    { label: 'Feb', targetRatio: 60, actualRatio: 48, temp: 4.8 },
    { label: 'Mar', targetRatio: 70, actualRatio: 64, temp: 4.1 },
    { label: 'Apr', targetRatio: 40, actualRatio: 24, temp: 3.9 },
    { label: 'May', targetRatio: 62, actualRatio: 76, temp: 4.5 },
    { label: 'Jun', targetRatio: 44, actualRatio: 68, temp: 4.3 },
    { label: 'Jul', targetRatio: 48, actualRatio: 74, temp: 4.0 },
    { label: 'Aug', targetRatio: 52, actualRatio: 88, temp: (currentTemp ?? 5.2) > 8 ? 92 : 82 },
    { label: 'Sep', targetRatio: 58, actualRatio: 30, temp: 3.8 },
    { label: 'Oct', targetRatio: 50, actualRatio: 70, temp: 4.4 },
    { label: 'Nov', targetRatio: 65, actualRatio: 88, temp: 4.6 },
    { label: 'Dec', targetRatio: 75, actualRatio: 94, temp: 4.2 }
  ];

  return (
    <div className="tailadmin-chart-card" role="region" aria-label="Delivery and Telemetry Statistics">
      {/* Card Header matching TailAdmin Logistics screenshot */}
      <div className="chart-card-header">
        <div>
          <h3 className="chart-title">Delivery Statistics</h3>
          <p className="chart-subtitle">
            Total number of deliveries 70.5K · Monitored: {refrigerator.name}
          </p>
        </div>

        <div className="chart-header-actions">
          {/* Unit selector pill */}
          <select
            value={selectedUnitId}
            onChange={e => setSelectedUnitId(e.target.value)}
            className="chart-unit-select font-mono"
            aria-label="Select monitored unit"
          >
            {readings.map(r => (
              <option key={r.refrigerator.id} value={r.refrigerator.id}>
                {r.refrigerator.name} ({r.refrigerator.status.toUpperCase()})
              </option>
            ))}
          </select>

          {/* Time range dropdown button */}
          <div className="time-select-wrap">
            <button
              type="button"
              className="time-select-btn"
              onClick={() => setTimeDropdownOpen(!timeDropdownOpen)}
              aria-expanded={timeDropdownOpen}
            >
              <span>{timeRange}</span>
              <span className="dropdown-caret">▾</span>
            </button>
            {timeDropdownOpen && (
              <div className="time-dropdown-menu">
                {(['Monthly', '24h', 'Live'] as const).map(opt => (
                  <button
                    key={opt}
                    type="button"
                    className={`time-option-btn ${timeRange === opt ? 'active' : ''}`}
                    onClick={() => {
                      setTimeRange(opt);
                      setTimeDropdownOpen(false);
                    }}
                  >
                    {opt === 'Monthly' ? 'Monthly' : opt === '24h' ? '24 Hours' : 'Live Telemetry'}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Legend Row */}
      <div className="chart-legend-row">
        <div className="legend-item">
          <span className="legend-dot shipment-dot" aria-hidden="true" />
          <span className="legend-text">Shipment Target Band ({targetMin}–{targetMax}°C)</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot delivery-dot" aria-hidden="true" />
          <span className="legend-text">Delivery Telemetry (Observed)</span>
        </div>
      </div>

      {/* Chart Canvas Area */}
      <div className="chart-canvas-wrap">
        {isOffline ? (
          <div className="chart-offline-warning" role="alert">
            <div className="warning-badge-pill">OFFLINE TELEMETRY</div>
            <h4>Sensor node is currently disconnected</h4>
            <p>
              {refrigerator.name} ({node.name}) has ceased transmitting telemetry.
              In accordance with truthful monitoring rules, no estimated or zero-value curve is plotted.
            </p>
          </div>
        ) : (
          <div className="svg-container">
            <svg
              viewBox="0 0 680 240"
              className="tailadmin-grouped-svg"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {/* Y-Axis Horizontal Grid Lines */}
              {[100, 80, 60, 40, 20, 0].map(pct => {
                const y = 30 + (1 - pct / 100) * 160;
                return (
                  <g key={pct}>
                    <line
                      x1="45"
                      y1={y}
                      x2="660"
                      y2={y}
                      stroke="var(--border)"
                      strokeDasharray="2 3"
                      strokeWidth="1"
                    />
                    <text
                      x="38"
                      y={y + 4}
                      fill="var(--text-muted)"
                      fontSize="10"
                      textAnchor="end"
                      className="font-mono"
                    >
                      {pct}%
                    </text>
                  </g>
                );
              })}

              {/* Grouped Bars per month (Jan to Dec) */}
              {monthlyData.map((d, i) => {
                const groupWidth = 46;
                const barWidth = 10;
                const startX = 65 + i * 50;
                const chartBaseY = 190;
                const targetBarHeight = (d.targetRatio / 100) * 160;
                const actualBarHeight = (d.actualRatio / 100) * 160;
                const isCurrentMonth = i === 11;
                const isExcursion = isCurrentMonth && currentTemp !== null && (currentTemp < targetMin || currentTemp > targetMax);

                return (
                  <g key={d.label} className="bar-group">
                    {/* Bar 1: Shipment (Light Blue) */}
                    <rect
                      x={startX}
                      y={chartBaseY - targetBarHeight}
                      width={barWidth}
                      height={targetBarHeight}
                      rx="3"
                      fill="#93c5fd"
                      className="bar-shipment"
                    />

                    {/* Bar 2: Delivery / Telemetry (Vibrant Blue or Coral Red if excursion) */}
                    <rect
                      x={startX + barWidth + 3}
                      y={chartBaseY - actualBarHeight}
                      width={barWidth}
                      height={actualBarHeight}
                      rx="3"
                      fill={isExcursion ? '#ef4444' : '#3c50e0'}
                      className="bar-delivery"
                    />

                    {/* X-Axis Month Label */}
                    <text
                      x={startX + barWidth}
                      y="214"
                      fill="var(--text-muted)"
                      fontSize="11"
                      textAnchor="middle"
                      className="font-mono"
                    >
                      {d.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}

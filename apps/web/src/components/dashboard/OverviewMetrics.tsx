import React from 'react';
import type { DashboardData } from '../../services/telemetryApi';

interface OverviewMetricsProps {
  summary: DashboardData['summary'];
}

export function OverviewMetrics({ summary }: OverviewMetricsProps) {
  const outOfRange = summary.attention;
  const offlineOrStale = summary.offline;
  const verifiedInRange = summary.healthy;
  const totalMonitored = summary.totalRefrigerators;

  return (
    <section className="kpi-strip" aria-label="Fleet operational summary">
      <div className={`kpi-item ${outOfRange > 0 ? 'accent-critical' : ''}`}>
        <p>Out of range</p>
        <strong>{outOfRange}</strong>
        <span>
          {outOfRange > 0
            ? 'Active temperature excursions'
            : 'No active breaches'}
        </span>
      </div>

      <div className={`kpi-item ${offlineOrStale > 0 ? 'accent-warning' : ''}`}>
        <p>Offline or stale</p>
        <strong>{offlineOrStale}</strong>
        <span>
          {offlineOrStale > 0
            ? 'Missing telemetry heartbeat'
            : 'All reporting fresh'}
        </span>
      </div>

      <div className="kpi-item accent-success">
        <p>Verified in range</p>
        <strong>{verifiedInRange}</strong>
        <span>
          {totalMonitored > 0
            ? `${Math.round((verifiedInRange / totalMonitored) * 100)}% of monitored fleet`
            : 'No units configured'}
        </span>
      </div>

      <div className="kpi-item">
        <p>Monitored units</p>
        <strong>{totalMonitored}</strong>
        <span>Storage fridges and transit vehicles</span>
      </div>
    </section>
  );
}

import React from 'react';
import type { TelemetryState } from '../../types/telemetry';

interface StatusPillProps {
  status: string;
  telemetryState?: TelemetryState;
  labelOverride?: string;
}

export function StatusPill({ status, telemetryState, labelOverride }: StatusPillProps) {
  let displayLabel = labelOverride;
  if (!displayLabel) {
    if (telemetryState === 'stale') displayLabel = 'Stale telemetry';
    else if (telemetryState === 'offline' || status === 'offline') displayLabel = 'Offline';
    else if (telemetryState === 'fresh_out_of_range') displayLabel = 'Out of range';
    else if (telemetryState === 'fresh_in_range') displayLabel = 'Verified in range';
    else if (telemetryState === 'waiting') displayLabel = 'Waiting for reading';
    else if (status === 'critical') displayLabel = 'Critical';
    else if (status === 'warning') displayLabel = 'Warning';
    else if (status === 'healthy' || status === 'online') displayLabel = 'Verified in range';
    else displayLabel = status.charAt(0).toUpperCase() + status.slice(1);
  }

  const toneClass = (
    telemetryState === 'offline' || status === 'offline' ? 'status-offline' :
    telemetryState === 'stale' ? 'status-stale' :
    telemetryState === 'fresh_out_of_range' || status === 'critical' ? 'status-critical' :
    status === 'warning' ? 'status-warning' :
    'status-success'
  );

  return (
    <span className={`status-pill ${toneClass}`} role="status">
      <span className="status-dot" aria-hidden="true" />
      <span className="status-text">{displayLabel}</span>
    </span>
  );
}

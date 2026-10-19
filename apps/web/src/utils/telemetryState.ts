import type { TelemetryState } from '../types/telemetry.js';

export interface TelemetryStateInput {
  temperatureC: number | null;
  recordedAt: string | null;
  isNodeOnline: boolean;
  target: { targetMinC: number; targetMaxC: number };
  now?: number;
}

export interface TelemetryStateResult {
  state: TelemetryState;
  label: string;
  temperatureDisplay: string;
  isSafeToDisplay: boolean;
  severity: 'healthy' | 'warning' | 'critical' | 'offline' | 'unknown';
}

export function determineTelemetryState(input: TelemetryStateInput): TelemetryStateResult {
  const { temperatureC, recordedAt, isNodeOnline, target, now = Date.now() } = input;

  if (!isNodeOnline || !recordedAt) {
    return {
      state: 'offline',
      label: 'Offline',
      temperatureDisplay: temperatureC !== null ? `${temperatureC.toFixed(1)}°C (last known)` : '--.-°C',
      isSafeToDisplay: false,
      severity: 'offline'
    };
  }

  const ageMs = now - new Date(recordedAt).getTime();
  const isStale = ageMs > 10 * 60_000;

  if (temperatureC === null || isNaN(temperatureC)) {
    return {
      state: 'waiting',
      label: 'Waiting for reading',
      temperatureDisplay: '--.-°C',
      isSafeToDisplay: false,
      severity: 'unknown'
    };
  }

  if (isStale) {
    return {
      state: 'stale',
      label: 'Stale telemetry',
      temperatureDisplay: `${temperatureC.toFixed(1)}°C (stale)`,
      isSafeToDisplay: false,
      severity: 'warning'
    };
  }

  if (temperatureC < target.targetMinC || temperatureC > target.targetMaxC) {
    const isCritical = temperatureC < target.targetMinC - 2 || temperatureC > target.targetMaxC + 2;
    return {
      state: 'fresh_out_of_range',
      label: 'Out of range',
      temperatureDisplay: `${temperatureC.toFixed(1)}°C`,
      isSafeToDisplay: true,
      severity: isCritical ? 'critical' : 'warning'
    };
  }

  return {
    state: 'fresh_in_range',
    label: 'Verified in range',
    temperatureDisplay: `${temperatureC.toFixed(1)}°C`,
    isSafeToDisplay: true,
    severity: 'healthy'
  };
}

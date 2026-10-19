import React from 'react';

export interface ExceptionSummaryInput {
  outOfRangeCount: number;
  offlineCount: number;
  totalCount: number;
  error?: string | null;
}

export interface ExceptionSummaryResult {
  severity: 'critical' | 'warning' | 'success' | 'error';
  badge: string;
  message: string;
}

export function getExceptionSummary(input: ExceptionSummaryInput): ExceptionSummaryResult {
  const { outOfRangeCount, offlineCount, totalCount, error } = input;

  if (error) {
    return {
      severity: 'error',
      badge: 'SYSTEM ERROR',
      message: 'Telemetry service connection failed. Attempting automatic reconnection.'
    };
  }

  if (outOfRangeCount > 0) {
    return {
      severity: 'critical',
      badge: 'CRITICAL EXCURSION',
      message: `${outOfRangeCount} of ${totalCount} monitored ${totalCount === 1 ? 'unit is' : 'units are'} out of safe temperature range. Immediate QA disposition required.`
    };
  }

  if (offlineCount > 0) {
    return {
      severity: 'warning',
      badge: 'COMMUNICATIONS ATTENTION',
      message: `${offlineCount} ${offlineCount === 1 ? 'unit cannot' : 'units cannot'} be verified because telemetry is offline or stale.`
    };
  }

  return {
    severity: 'success',
    badge: 'FLEET NORMAL',
    message: `All ${totalCount} monitored units have fresh readings within configured limits.`
  };
}

export function ExceptionStrip(props: ExceptionSummaryInput) {
  const summary = getExceptionSummary(props);

  return (
    <aside className={`exception-strip strip-${summary.severity}`} role={summary.severity === 'success' ? 'status' : 'alert'}>
      <span className="strip-badge">{summary.badge}</span>
      <span className="strip-msg">{summary.message}</span>
    </aside>
  );
}

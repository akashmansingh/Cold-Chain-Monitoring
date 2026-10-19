import React from 'react';
import type { Alert } from '../../types/alert';
import { formatDate } from '../../utils/formatDate';

interface AlertListProps {
  alerts: Alert[];
  offlineCount?: number;
  totalUnits?: number;
  onReviewAlert?: (alert: Alert) => void;
}

export function AlertList({ alerts, offlineCount = 0, onReviewAlert }: AlertListProps) {
  // Sort critical unresolved conditions before warnings, then oldest detection time
  const sortedAlerts = [...alerts].sort((a, b) => {
    if (a.severity === 'critical' && b.severity !== 'critical') return -1;
    if (b.severity === 'critical' && a.severity !== 'critical') return 1;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  return (
    <section className="panel alerts" id="alerts" aria-label="Active exceptions and alerts">
      <div className="panel-head">
        <div>
          <p className="eyebrow">ACTIVE EXCEPTIONS</p>
          <h2>Requires attention</h2>
        </div>
        <span className="count font-mono" aria-label={`${sortedAlerts.length} active exceptions`}>
          {sortedAlerts.length}
        </span>
      </div>

      {sortedAlerts.length > 0 ? (
        <div className="alerts-list">
          {sortedAlerts.map(alert => (
            <article className="alert-item" key={alert.id}>
              <span className={`alert-badge ${alert.severity}`}>
                {alert.severity === 'critical' ? 'CRITICAL' : 'WARNING'}
              </span>
              <div className="alert-body" style={{ flex: 1 }}>
                <b>{alert.message}</b>
                <small>
                  Unit: <span className="font-mono">{alert.refrigeratorId}</span> · Probe/Node:{' '}
                  <span className="font-mono">{alert.sensorId}</span> · Detected:{' '}
                  <span className="font-mono">{formatDate(alert.createdAt)}</span>
                </small>
              </div>
              <button
                className="quiet"
                onClick={() => onReviewAlert?.(alert)}
                aria-label={`Review exception for ${alert.refrigeratorId}`}
              >
                Review
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-alerts">
          {offlineCount > 0 ? (
            <p>
              <strong style={{ color: 'var(--warning)', display: 'block', marginBottom: '4px' }}>
                Status Incomplete
              </strong>
              {offlineCount} {offlineCount === 1 ? 'unit cannot' : 'units cannot'} be verified because telemetry is offline.
            </p>
          ) : (
            <p>All monitored units have fresh readings within their configured limits.</p>
          )}
        </div>
      )}
    </section>
  );
}

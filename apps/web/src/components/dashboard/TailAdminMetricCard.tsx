import React from 'react';

export function formatMetricDelta(delta: string): string {
  if (!delta) return '';
  if (/^\d+(\.\d+)?%$/.test(delta)) {
    return `+${delta}`;
  }
  return delta;
}

export function getMetricDeltaTone(type: 'positive' | 'negative' | 'neutral' | 'attention'): string {
  switch (type) {
    case 'positive':
      return 'delta-positive';
    case 'attention':
      return 'delta-attention';
    case 'negative':
      return 'delta-negative';
    default:
      return 'delta-neutral';
  }
}

export interface TailAdminMetricCardProps {
  icon: React.ReactNode;
  iconBg?: string;
  iconColor?: string;
  value: string | number;
  label: string;
  delta: string;
  deltaType?: 'positive' | 'negative' | 'neutral' | 'attention';
}

export function TailAdminMetricCard({
  icon,
  iconBg = 'var(--tailadmin-blue-light)',
  iconColor = 'var(--tailadmin-blue)',
  value,
  label,
  delta,
  deltaType = 'positive'
}: TailAdminMetricCardProps) {
  const deltaClass = getMetricDeltaTone(deltaType);
  const formattedDelta = formatMetricDelta(delta);

  return (
    <div className="tailadmin-metric-card" role="region" aria-label={label}>
      <div
        className="metric-icon-box"
        style={{ backgroundColor: iconBg, color: iconColor }}
        aria-hidden="true"
      >
        {icon}
      </div>

      <div className="metric-info-wrap">
        <div className="metric-top-row">
          <div className="metric-bold-value font-mono">{value}</div>
          {formattedDelta && (
            <span className={`metric-delta-badge ${deltaClass}`}>
              {formattedDelta}
            </span>
          )}
        </div>
        <div className="metric-sub-label">{label}</div>
      </div>
    </div>
  );
}

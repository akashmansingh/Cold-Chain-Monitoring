import React from 'react';
import type { DashboardData } from '../../services/telemetryApi';
import { TailAdminMetricCard } from './TailAdminMetricCard';

interface OverviewMetricsProps {
  summary: DashboardData['summary'];
  readings?: DashboardData['readings'];
}

export function OverviewMetrics({ summary, readings }: OverviewMetricsProps) {
  const totalMonitored = summary.totalRefrigerators;
  const verifiedInRange = summary.healthy;
  const outOfRange = summary.attention;
  const offlineCount = summary.offline;
  const totalExceptions = outOfRange + offlineCount;

  // Transit units count
  const transitCount = readings
    ? readings.filter(r => r.refrigerator.location === 'Transit').length
    : 2;

  const inRangePercent = totalMonitored > 0
    ? Math.round((verifiedInRange / totalMonitored) * 100)
    : 100;

  return (
    <section className="tailadmin-metrics-grid" aria-label="Fleet operational metrics">
      {/* 1. Total Orders / Monitored Units */}
      <TailAdminMetricCard
        icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </svg>
        }
        iconBg="rgba(60, 80, 224, 0.08)"
        iconColor="#3c50e0"
        value={totalMonitored.toLocaleString()}
        label="Total Monitored Units"
        delta="+20%"
        deltaType="positive"
      />

      {/* 2. Orders in Transit */}
      <TailAdminMetricCard
        icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="3" width="15" height="13" rx="2" />
            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
            <circle cx="5.5" cy="18.5" r="2.5" />
            <circle cx="18.5" cy="18.5" r="2.5" />
          </svg>
        }
        iconBg="rgba(16, 185, 129, 0.1)"
        iconColor="#10b981"
        value={transitCount.toLocaleString()}
        label="Orders in Transit"
        delta="+20%"
        deltaType="positive"
      />

      {/* 3. Verified In-Range */}
      <TailAdminMetricCard
        icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <polyline points="9 12 11 14 15 10" />
          </svg>
        }
        iconBg="rgba(2, 132, 199, 0.1)"
        iconColor="#0284c7"
        value={verifiedInRange.toLocaleString()}
        label="Verified In-Range"
        delta={`+${inRangePercent}%`}
        deltaType="positive"
      />

      {/* 4. Exceptions & Offline */}
      <TailAdminMetricCard
        icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        }
        iconBg={totalExceptions > 0 ? "rgba(239, 68, 68, 0.1)" : "rgba(100, 116, 139, 0.08)"}
        iconColor={totalExceptions > 0 ? "#ef4444" : "#64748b"}
        value={totalExceptions.toLocaleString()}
        label="Exceptions & Offline"
        delta={totalExceptions > 0 ? "Needs Attention" : "All Clear"}
        deltaType={outOfRange > 0 ? "attention" : offlineCount > 0 ? "negative" : "positive"}
      />
    </section>
  );
}

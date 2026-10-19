import React from 'react';
import { ExceptionStrip } from '../../components/dashboard/ExceptionStrip';
import { OverviewMetrics } from '../../components/dashboard/OverviewMetrics';
import { TemperatureChart } from '../../components/dashboard/TemperatureChart';
import { AlertList } from '../../components/alerts/AlertList';
import { ReadingsTable } from '../../components/dashboard/ReadingsTable';
import type { DashboardData } from '../../services/telemetryApi';

interface DashboardProps {
  data: DashboardData;
}

export function Dashboard({ data }: DashboardProps) {
  const { summary, readings, alerts } = data;

  return (
    <main className="dashboard-content" role="main">
      {/* High-priority exception strip */}
      <ExceptionStrip
        outOfRangeCount={summary.attention}
        offlineCount={summary.offline}
        totalCount={summary.totalRefrigerators}
      />

      {/* Aligned 4-metric KPI row with thin dividers */}
      <OverviewMetrics summary={summary} />

      {/* Asymmetric 7/5 analysis grid */}
      <div className="analysis-grid">
        <TemperatureChart readings={readings} />
        <AlertList
          alerts={alerts}
          offlineCount={summary.offline}
          totalUnits={summary.totalRefrigerators}
        />
      </div>

      {/* Full-width fleet comparison table */}
      <ReadingsTable readings={readings} />
    </main>
  );
}

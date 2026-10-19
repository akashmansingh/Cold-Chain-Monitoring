import React from 'react';
import { ExceptionStrip } from '../../components/dashboard/ExceptionStrip';
import { OverviewMetrics } from '../../components/dashboard/OverviewMetrics';
import { TemperatureChart } from '../../components/dashboard/TemperatureChart';
import { ComplianceCard } from '../../components/dashboard/ComplianceCard';
import { DeliveryVehiclesCard } from '../../components/dashboard/DeliveryVehiclesCard';
import { TrackingDeliveryCard } from '../../components/dashboard/TrackingDeliveryCard';
import { ReadingsTable } from '../../components/dashboard/ReadingsTable';
import type { DashboardData } from '../../services/telemetryApi';

interface DashboardProps {
  data: DashboardData;
}

export function Dashboard({ data }: DashboardProps) {
  const { summary, readings } = data;

  return (
    <main className="dashboard-content tailadmin-logistics-page" role="main">
      {/* High-priority exception strip */}
      <ExceptionStrip
        outOfRangeCount={summary.attention}
        offlineCount={summary.offline}
        totalCount={summary.totalRefrigerators}
      />

      {/* 1. TailAdmin 4-Card Top Metric Strip */}
      <OverviewMetrics summary={summary} readings={readings} />

      {/* 2. Asymmetric Grid Layout: Left Column (8 cols) + Right Column (4 cols) */}
      <div className="tailadmin-main-grid">
        {/* Left Column (8 cols / 2fr) */}
        <div className="grid-left-col">
          {/* Delivery Statistics Chart Card */}
          <TemperatureChart readings={readings} />

          {/* Middle Split Row (Two Cards) */}
          <div className="split-cards-row">
            <ComplianceCard
              complianceRate={99.4}
              totalSamples={9258}
            />
            <DeliveryVehiclesCard
              vehicleCount={29}
              statusLabel="On-route"
              deltaText="+3.85% than last Week"
            />
          </div>
        </div>

        {/* Right Column (4 cols / 1fr) */}
        <div className="grid-right-col">
          <TrackingDeliveryCard
            trackingId="#28745-72809bjk"
            status="In Transit"
            courierName="Devid walthen"
            courierRole="Courier"
          />
        </div>
      </div>

      {/* 3. Bottom Full-Width Delivery & Telemetry Activities Table */}
      <ReadingsTable readings={readings} />
    </main>
  );
}

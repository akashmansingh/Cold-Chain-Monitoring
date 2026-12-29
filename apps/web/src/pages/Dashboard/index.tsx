import { ExceptionStrip } from '../../components/dashboard/ExceptionStrip';
import { ColdBay } from '../../components/dashboard/ColdBay';
import { ReadingsTable } from '../../components/dashboard/ReadingsTable';
import type { DashboardData } from '../../services/telemetryApi';

export function Dashboard({ data }: { data: DashboardData }) {
  const { summary, readings } = data;
  return (
    <main className="dashboard-content manifest-page">
      <h1 className="manifest-title">{summary.healthy} of {summary.totalRefrigerators} units in range</h1>
      <ExceptionStrip outOfRangeCount={summary.attention} offlineCount={summary.offline} totalCount={summary.totalRefrigerators} />
      <ColdBay readings={readings} />
      <ReadingsTable readings={readings} />
    </main>
  );
}

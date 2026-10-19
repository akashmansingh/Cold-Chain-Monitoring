import React, { useState } from 'react';
import type { DashboardData } from '../../services/telemetryApi';
import { formatDate } from '../../utils/formatDate';
import { formatRelativeAge } from '../../utils/formatRelativeAge';
import { formatTemperature } from '../../utils/formatTemperature';
import { determineTelemetryState } from '../../utils/telemetryState';
import { StatusPill } from '../ui/StatusPill';

interface ReadingsTableProps {
  readings: DashboardData['readings'];
}

type SortField = 'exceptions' | 'unit' | 'temp' | 'lastUpdated';
type SortDirection = 'asc' | 'desc';

export function ReadingsTable({ readings }: ReadingsTableProps) {
  const [sortField, setSortField] = useState<SortField>('exceptions');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const getSeverityRank = (status: string) => {
    if (status === 'critical') return 1;
    if (status === 'warning') return 2;
    if (status === 'offline') return 3;
    return 4; // healthy
  };

  const sortedReadings = [...readings].sort((a, b) => {
    let comparison = 0;
    if (sortField === 'exceptions') {
      comparison = getSeverityRank(a.refrigerator.status) - getSeverityRank(b.refrigerator.status);
    } else if (sortField === 'unit') {
      comparison = a.refrigerator.name.localeCompare(b.refrigerator.name);
    } else if (sortField === 'temp') {
      const tempA = a.telemetry.temperatureC ?? -999;
      const tempB = b.telemetry.temperatureC ?? -999;
      comparison = tempA - tempB;
    } else if (sortField === 'lastUpdated') {
      const timeA = a.node.lastSeenAt ? new Date(a.node.lastSeenAt).getTime() : 0;
      const timeB = b.node.lastSeenAt ? new Date(b.node.lastSeenAt).getTime() : 0;
      comparison = timeB - timeA;
    }
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  return (
    <section className="panel table-panel" id="refrigerators" aria-label="Fleet Telemetry Table">
      <div className="panel-head">
        <div>
          <p className="eyebrow">FLEET TELEMETRY</p>
          <h2>Monitored storage and transport units</h2>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Sorted by: <strong>{sortField === 'exceptions' ? 'Exceptions first' : sortField}</strong>
          </span>
          <button
            className="quiet"
            onClick={() => handleSort('exceptions')}
            aria-label="Reset sort to exceptions first"
          >
            Sort exceptions first
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th
                onClick={() => handleSort('unit')}
                style={{ cursor: 'pointer' }}
                aria-sort={sortField === 'unit' ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                Unit & Location {sortField === 'unit' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th>Status</th>
              <th
                onClick={() => handleSort('temp')}
                style={{ cursor: 'pointer' }}
                aria-sort={sortField === 'temp' ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                Current Temperature {sortField === 'temp' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th>Target Range</th>
              <th>Humidity</th>
              <th>Owning ESP32 Node</th>
              <th
                onClick={() => handleSort('lastUpdated')}
                style={{ cursor: 'pointer' }}
                aria-sort={sortField === 'lastUpdated' ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                Last Seen {sortField === 'lastUpdated' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedReadings.map(({ refrigerator, node, sensor, telemetry }) => {
              const telState = determineTelemetryState({
                temperatureC: telemetry.temperatureC,
                recordedAt: telemetry.recordedAt,
                isNodeOnline: node.status === 'online',
                target: {
                  targetMinC: refrigerator.targetMinC,
                  targetMaxC: refrigerator.targetMaxC
                }
              });

              return (
                <tr key={`${refrigerator.id}-${sensor.id}`}>
                  <td>
                    <b>{refrigerator.name}</b>
                    <small>
                      <span className="font-mono">{refrigerator.id}</span> · {refrigerator.location}
                    </small>
                  </td>

                  <td>
                    <StatusPill
                      status={refrigerator.status}
                      telemetryState={telState.state}
                    />
                  </td>

                  <td>
                    <b className={telState.state === 'fresh_out_of_range' ? 'font-mono' : 'font-mono'}>
                      {formatTemperature(telemetry.temperatureC)}
                    </b>
                    <small>
                      {telemetry.temperatureC === null
                        ? 'No valid reading'
                        : telState.state === 'stale'
                        ? 'Stale reading'
                        : 'Calibrated PT1000'}
                    </small>
                  </td>

                  <td className="font-mono">
                    {refrigerator.targetMinC.toFixed(1)}–{refrigerator.targetMaxC.toFixed(1)}°C
                  </td>

                  <td className="font-mono">
                    {telemetry.humidityRh !== null ? `${telemetry.humidityRh.toFixed(0)}% RH` : '--% RH'}
                  </td>

                  <td>
                    <b>{node.name}</b>
                    <small className="font-mono">{node.macAddress}</small>
                  </td>

                  <td>
                    <span
                      title={node.lastSeenAt ? formatDate(node.lastSeenAt) : 'Never'}
                      className="font-mono"
                    >
                      {formatRelativeAge(node.lastSeenAt)}
                    </span>
                    <small>{node.status === 'online' ? 'Live heartbeat' : 'Disconnected'}</small>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

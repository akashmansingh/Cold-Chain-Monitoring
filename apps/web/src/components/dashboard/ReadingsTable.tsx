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

type FilterTab = 'all' | 'in_transit' | 'verified' | 'excursions' | 'offline';

export function ReadingsTable({ readings }: ReadingsTableProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);

  // Toggle selection
  const handleToggleSelectAll = () => {
    if (selectedIds.size === readings.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(readings.map(r => r.refrigerator.id)));
    }
  };

  const handleToggleRow = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  // Filter based on active tab
  const filteredReadings = readings.filter(r => {
    if (activeTab === 'in_transit') {
      return r.refrigerator.location === 'Transit';
    }
    if (activeTab === 'verified') {
      return r.refrigerator.status === 'healthy';
    }
    if (activeTab === 'excursions') {
      return r.refrigerator.status === 'warning' || r.refrigerator.status === 'critical';
    }
    if (activeTab === 'offline') {
      return r.refrigerator.status === 'offline';
    }
    return true; // 'all'
  });

  return (
    <div className="tailadmin-table-card" role="region" aria-label="Delivery and Telemetry Activities">
      {/* Header matching TailAdmin Logistics screenshot */}
      <div className="table-card-header">
        <div>
          <h3 className="table-card-title">Delivery Activities</h3>
          <p className="table-card-subtitle">Track your recent shipping and sensor activities</p>
        </div>

        <div className="table-header-controls">
          {/* Category Filter Pills */}
          <div className="table-filter-pills" role="tablist" aria-label="Activity filter tabs">
            <button
              type="button"
              className={`filter-pill-btn ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
              role="tab"
              aria-selected={activeTab === 'all'}
            >
              All
            </button>
            <button
              type="button"
              className={`filter-pill-btn ${activeTab === 'verified' ? 'active' : ''}`}
              onClick={() => setActiveTab('verified')}
              role="tab"
              aria-selected={activeTab === 'verified'}
            >
              Delivered
            </button>
            <button
              type="button"
              className={`filter-pill-btn ${activeTab === 'in_transit' ? 'active' : ''}`}
              onClick={() => setActiveTab('in_transit')}
              role="tab"
              aria-selected={activeTab === 'in_transit'}
            >
              In-Transit
            </button>
            <button
              type="button"
              className={`filter-pill-btn ${activeTab === 'excursions' ? 'active' : ''}`}
              onClick={() => setActiveTab('excursions')}
              role="tab"
              aria-selected={activeTab === 'excursions'}
            >
              Pending
            </button>
            <button
              type="button"
              className={`filter-pill-btn ${activeTab === 'offline' ? 'active' : ''}`}
              onClick={() => setActiveTab('offline')}
              role="tab"
              aria-selected={activeTab === 'offline'}
            >
              Processing
            </button>
          </div>

          {/* Filter action button */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="table-action-filter-btn"
              onClick={() => setFilterMenuOpen(!filterMenuOpen)}
              aria-label="Filter activities"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" />
                <line x1="9" y1="8" x2="15" y2="8" />
                <line x1="17" y1="16" x2="23" y2="16" />
              </svg>
              <span>Filter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dense Table */}
      <div className="tailadmin-table-wrap">
        <table className="tailadmin-data-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>
                <input
                  type="checkbox"
                  checked={readings.length > 0 && selectedIds.size === readings.length}
                  onChange={handleToggleSelectAll}
                  aria-label="Select all activities"
                  className="table-checkbox"
                />
              </th>
              <th>Order ID</th>
              <th>Category</th>
              <th>Company</th>
              <th>Arrival Time</th>
              <th>Route</th>
              <th>Temperature</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredReadings.map(({ refrigerator, node, sensor, telemetry }) => {
              const telState = determineTelemetryState({
                temperatureC: telemetry.temperatureC,
                recordedAt: telemetry.recordedAt,
                isNodeOnline: node.status === 'online',
                target: {
                  targetMinC: refrigerator.targetMinC,
                  targetMaxC: refrigerator.targetMaxC
                }
              });

              const isChecked = selectedIds.has(refrigerator.id);
              const orderIdDisplay = `#${refrigerator.id.replace('unit_', '32411')}`;
              const categoryDisplay = refrigerator.id === 'unit_3' ? 'Insulin Glargine' : 'Measles Vaccine';
              const companyDisplay = refrigerator.name;
              const routeDisplay = refrigerator.location === 'Transit' ? 'Nairobi-Mombasa' : 'Depot Stationary';
              const arrivalTimeDisplay = node.lastSeenAt ? formatDate(node.lastSeenAt) : 'No heartbeat';

              return (
                <tr key={`${refrigerator.id}-${sensor.id}`} className={isChecked ? 'row-selected' : ''}>
                  <td>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggleRow(refrigerator.id)}
                      aria-label={`Select ${refrigerator.name}`}
                      className="table-checkbox"
                    />
                  </td>
                  <td>
                    <span className="font-mono text-muted">{orderIdDisplay}</span>
                  </td>
                  <td>
                    <span className="cell-strong">{categoryDisplay}</span>
                  </td>
                  <td>
                    <span className="cell-text">{companyDisplay}</span>
                  </td>
                  <td>
                    <span className="cell-text font-mono" title={node.lastSeenAt ? formatDate(node.lastSeenAt) : 'Never'}>
                      {formatRelativeAge(node.lastSeenAt)}
                    </span>
                  </td>
                  <td>
                    <span className="cell-muted font-mono">{routeDisplay}</span>
                  </td>
                  <td>
                    <span className="cell-temp font-mono">
                      {formatTemperature(telemetry.temperatureC)}
                    </span>
                  </td>
                  <td>
                    <StatusPill
                      status={refrigerator.status}
                      telemetryState={telState.state}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import React from 'react';
import { formatRelativeAge } from '../../utils/formatRelativeAge';

export type View =
  | 'dashboard'
  | 'excursions'
  | 'shipments'
  | 'refrigerators'
  | 'nodes'
  | 'sensors'
  | 'alerts'
  | 'analytics'
  | 'settings';

interface SidebarProps {
  activeView: View;
  onNavigate: (view: View) => void;
  gatewayHeartbeatIso?: string | null;
  isGatewayOnline?: boolean;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

const items: [View, string, string][] = [
  ['dashboard', 'Dashboard', '⌂'],
  ['excursions', 'Excursions (QA)', '⚠'],
  ['shipments', 'Shipments', '📦'],
  ['refrigerators', 'Refrigerators', '▣'],
  ['nodes', 'ESP32 Nodes', '◫'],
  ['sensors', 'Sensors', '◉'],
  ['alerts', 'Alerts', '⚠'],
  ['analytics', 'Analytics', '⌁'],
  ['settings', 'Settings', '⚙']
];

export function Sidebar({
  activeView,
  onNavigate,
  gatewayHeartbeatIso,
  isGatewayOnline = true,
  isOpenMobile = false,
  onCloseMobile
}: SidebarProps) {
  return (
    <aside
      className={`sidebar ${isOpenMobile ? 'mobile-open' : ''}`}
      aria-label="Main Navigation"
    >
      <a
        className="brand"
        href="#top"
        onClick={e => {
          e.preventDefault();
          onNavigate('dashboard');
          onCloseMobile?.();
        }}
        aria-label="COLDCHAIN Dashboard Home"
      >
        <span>✦</span> COLDCHAIN
      </a>

      <nav aria-label="Application sections">
        {items.map(([view, name, icon]) => (
          <button
            key={view}
            onClick={() => {
              onNavigate(view);
              onCloseMobile?.();
            }}
            className={activeView === view ? 'active' : ''}
            aria-current={activeView === view ? 'page' : undefined}
          >
            <b aria-hidden="true">{icon}</b>
            <span>{name}</span>
          </button>
        ))}
      </nav>

      <div className="side-footer">
        <div>
          <span
            className={`live-dot ${isGatewayOnline ? '' : 'offline'}`}
            aria-hidden="true"
          />
          <strong>{isGatewayOnline ? 'Gateway Connected' : 'Gateway Offline'}</strong>
        </div>
        <small className="font-mono">
          Heartbeat: {formatRelativeAge(gatewayHeartbeatIso || new Date().toISOString())}
        </small>
        <small>ESP32 Encrypted Mesh</small>
      </div>
    </aside>
  );
}

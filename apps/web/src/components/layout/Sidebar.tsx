import React, { useState } from 'react';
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

export function Sidebar({
  activeView,
  onNavigate,
  gatewayHeartbeatIso,
  isGatewayOnline = true,
  isOpenMobile = false,
  onCloseMobile
}: SidebarProps) {
  const [dashboardOpen, setDashboardOpen] = useState(true);

  const handleNav = (view: View) => {
    onNavigate(view);
    onCloseMobile?.();
  };

  return (
    <aside
      className={`sidebar tailadmin-sidebar ${isOpenMobile ? 'mobile-open' : ''}`}
      aria-label="Main Navigation"
    >
      {/* Brand Header */}
      <div className="tailadmin-brand">
        <a
          href="#top"
          onClick={e => {
            e.preventDefault();
            handleNav('dashboard');
          }}
          className="brand-link"
          aria-label="TailAdmin ColdChain Home"
        >
          <div className="brand-logo-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="6" width="4" height="12" rx="2" fill="white" />
              <rect x="10" y="3" width="4" height="18" rx="2" fill="white" />
              <rect x="17" y="8" width="4" height="10" rx="2" fill="white" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-title">TailAdmin</span>
            <span className="brand-sub">ColdChain</span>
          </div>
        </a>
      </div>

      <div className="sidebar-scroll-area">
        {/* Section: MENU */}
        <div className="nav-group-label">MENU</div>
        <nav className="tailadmin-nav" aria-label="Main Menu">
          {/* Dashboard Collapsible Group */}
          <div className="nav-collapsible">
            <button
              type="button"
              className={`nav-group-trigger ${activeView === 'dashboard' || activeView === 'analytics' ? 'group-active' : ''}`}
              onClick={() => setDashboardOpen(!dashboardOpen)}
              aria-expanded={dashboardOpen}
            >
              <span className="nav-icon-wrap">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                </svg>
              </span>
              <span className="nav-label">Dashboard</span>
              <span className={`nav-chevron ${dashboardOpen ? 'open' : ''}`}>›</span>
            </button>

            {dashboardOpen && (
              <div className="nav-subitems">
                <button
                  type="button"
                  className="subitem-btn"
                  onClick={() => handleNav('analytics')}
                >
                  eCommerce
                </button>
                <button
                  type="button"
                  className={`subitem-btn ${activeView === 'analytics' ? 'active' : ''}`}
                  onClick={() => handleNav('analytics')}
                >
                  Analytics
                </button>
                <button
                  type="button"
                  className="subitem-btn"
                  onClick={() => handleNav('refrigerators')}
                >
                  Marketing
                </button>
                <button
                  type="button"
                  className="subitem-btn"
                  onClick={() => handleNav('refrigerators')}
                >
                  CRM
                </button>
                <button
                  type="button"
                  className="subitem-btn"
                  onClick={() => handleNav('shipments')}
                >
                  Stocks
                </button>
                <button
                  type="button"
                  className="subitem-btn"
                  onClick={() => handleNav('dashboard')}
                >
                  SaaS
                </button>
                <button
                  type="button"
                  className={`subitem-btn subitem-highlight ${activeView === 'dashboard' ? 'active' : ''}`}
                  onClick={() => handleNav('dashboard')}
                >
                  Logistics
                </button>
              </div>
            )}
          </div>

          {/* Direct Menu Items */}
          <button
            type="button"
            className={`nav-item-btn ${activeView === 'excursions' ? 'active' : ''}`}
            onClick={() => handleNav('excursions')}
          >
            <span className="nav-icon-wrap">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </span>
            <span className="nav-label">AI</span>
            <span className="pill-tag new">NEW</span>
          </button>

          <button
            type="button"
            className={`nav-item-btn ${activeView === 'shipments' ? 'active' : ''}`}
            onClick={() => handleNav('shipments')}
          >
            <span className="nav-icon-wrap">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" rx="2" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            </span>
            <span className="nav-label">Sales</span>
            <span className="pill-tag new">NEW</span>
          </button>

          <button
            type="button"
            className={`nav-item-btn ${activeView === 'refrigerators' ? 'active' : ''}`}
            onClick={() => handleNav('refrigerators')}
          >
            <span className="nav-icon-wrap">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </span>
            <span className="nav-label">Finance</span>
            <span className="pill-tag new">NEW</span>
          </button>

          <button
            type="button"
            className={`nav-item-btn ${activeView === 'nodes' ? 'active' : ''}`}
            onClick={() => handleNav('nodes')}
          >
            <span className="nav-icon-wrap">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="2" />
                <path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14" />
              </svg>
            </span>
            <span className="nav-label">ESP32 Gateways</span>
            <span className={`live-badge-dot ${isGatewayOnline ? 'online' : 'offline'}`} />
          </button>

          <button
            type="button"
            className={`nav-item-btn ${activeView === 'alerts' ? 'active' : ''}`}
            onClick={() => handleNav('alerts')}
          >
            <span className="nav-icon-wrap">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </span>
            <span className="nav-label">Audit Logs</span>
          </button>
        </nav>

        {/* Section: SUPPORT */}
        <div className="nav-group-label" style={{ marginTop: '24px' }}>SUPPORT</div>
        <nav className="tailadmin-nav" aria-label="Support Menu">
          <button
            type="button"
            className="nav-item-btn"
            onClick={() => handleNav('settings')}
          >
            <span className="nav-icon-wrap">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </span>
            <span className="nav-label">Documentation</span>
          </button>
        </nav>
      </div>

      {/* Gateway Telemetry Footer */}
      <div className="tailadmin-side-footer">
        <div className="footer-status-row">
          <span className={`live-dot ${isGatewayOnline ? '' : 'offline'}`} aria-hidden="true" />
          <strong className="footer-status-title">{isGatewayOnline ? 'Gateway Connected' : 'Gateway Offline'}</strong>
        </div>
        <div className="footer-heartbeat font-mono">
          Heartbeat: {formatRelativeAge(gatewayHeartbeatIso || new Date().toISOString())}
        </div>
      </div>
    </aside>
  );
}

import React from 'react';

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
  isGatewayOnline?: boolean;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

interface NavItem {
  view: View;
  label: string;
  icon: React.ReactNode;
}

const mainNavItems: NavItem[] = [
  {
    view: 'dashboard',
    label: 'Dashboard',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </svg>
    )
  },
  {
    view: 'shipments',
    label: 'Shipments',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="3" width="15" height="13" rx="2" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    )
  },
  {
    view: 'refrigerators',
    label: 'Refrigerators',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <line x1="4" y1="10" x2="20" y2="10" />
        <line x1="10" y1="6" x2="10" y2="7" />
        <line x1="10" y1="14" x2="10" y2="16" />
      </svg>
    )
  },
  {
    view: 'nodes',
    label: 'ESP32 Nodes',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="2" />
        <path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14" />
      </svg>
    )
  },
  {
    view: 'sensors',
    label: 'Sensors',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
      </svg>
    )
  },
  {
    view: 'excursions',
    label: 'Excursions (QA)',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    )
  },
  {
    view: 'alerts',
    label: 'Alerts',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    )
  },
  {
    view: 'analytics',
    label: 'Analytics',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    )
  }
];

const supportNavItems: NavItem[] = [
  {
    view: 'settings',
    label: 'Settings & Thresholds',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    )
  }
];

export function Sidebar({
  activeView,
  onNavigate,
  isGatewayOnline = true,
  isOpenMobile = false,
  onCloseMobile
}: SidebarProps) {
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
          aria-label="ColdChain Fleet Monitor Home"
        >
          <div className="brand-logo-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="6" width="4" height="12" rx="2" fill="white" />
              <rect x="10" y="3" width="4" height="18" rx="2" fill="white" />
              <rect x="17" y="8" width="4" height="10" rx="2" fill="white" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-title">ColdChain</span>
            <span className="brand-sub">Fleet Monitor</span>
          </div>
        </a>
      </div>

      <div className="sidebar-scroll-area">
        {/* Section: OPERATIONS */}
        <div className="nav-group-label">OPERATIONS</div>
        <nav className="tailadmin-nav" aria-label="Operations Menu">
          {mainNavItems.map(item => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                className={`nav-item-btn ${isActive ? 'active' : ''}`}
                onClick={() => handleNav(item.view)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="nav-icon-wrap" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="nav-label">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Section: SYSTEM */}
        <div className="nav-group-label" style={{ marginTop: '24px' }}>SYSTEM</div>
        <nav className="tailadmin-nav" aria-label="System Menu">
          {supportNavItems.map(item => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                className={`nav-item-btn ${isActive ? 'active' : ''}`}
                onClick={() => handleNav(item.view)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="nav-icon-wrap" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="nav-label">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Clean System Status Footer */}
      <div className="tailadmin-side-footer">
        <div className="footer-status-row">
          <span className={`live-dot ${isGatewayOnline ? '' : 'offline'}`} aria-hidden="true" />
          <strong className="footer-status-title">{isGatewayOnline ? 'System Online' : 'System Offline'}</strong>
        </div>
        <div className="footer-version font-mono">
          ColdChain Platform v1.0
        </div>
      </div>
    </aside>
  );
}

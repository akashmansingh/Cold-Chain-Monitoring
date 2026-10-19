import React, { useState, useEffect, useRef } from 'react';
import { formatDate } from '../../utils/formatDate';

interface HeaderProps {
  onRefresh: () => void;
  mode: 'live' | 'demo';
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onLogout: () => void;
  lastUpdatedIso?: string | null;
  reportingCount?: number;
  totalCount?: number;
  onToggleMobileMenu?: () => void;
}

export function Header({
  onRefresh,
  mode,
  theme,
  onToggleTheme,
  onLogout,
  lastUpdatedIso,
  reportingCount,
  totalCount,
  onToggleMobileMenu
}: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  const handleRefreshClick = async () => {
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setTimeout(() => setIsRefreshing(false), 400);
    }
  };

  // Close profile menu on click outside or Escape key
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const freshnessLabel =
    mode === 'live'
      ? reportingCount !== undefined && totalCount !== undefined
        ? `Live · ${reportingCount} of ${totalCount} reporting`
        : 'Live telemetry'
      : 'Sample data · API offline';

  const lastUpdatedDisplay = lastUpdatedIso ? ` · ${formatDate(lastUpdatedIso)}` : '';

  return (
    <header className="header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {onToggleMobileMenu && (
          <button
            className="mobile-menu-btn"
            onClick={onToggleMobileMenu}
            aria-label="Toggle navigation drawer"
          >
            ☰
          </button>
        )}
        <div>
          <p className="eyebrow">OPERATIONS</p>
          <h1>Cold-chain monitoring</h1>
        </div>
      </div>

      <div className="header-actions">
        <span className={`updated ${mode}`}>
          <i aria-hidden="true" />
          <span>
            {freshnessLabel}
            <span className="font-mono">{lastUpdatedDisplay}</span>
          </span>
        </span>

        <button
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label={`Switch to ${nextTheme} theme`}
          title={`Switch to ${nextTheme} theme`}
        >
          {theme === 'dark' ? '☀ Light' : '☾ Dark'}
        </button>

        <button
          onClick={handleRefreshClick}
          disabled={isRefreshing}
          aria-label="Refresh telemetry data"
        >
          {isRefreshing ? '↻ Refreshing…' : '↻ Refresh telemetry'}
        </button>

        <div className="profile-wrap" ref={menuRef}>
          <button
            className="avatar"
            aria-label="Open profile menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            AC
          </button>

          {open && (
            <div className="profile-menu" role="dialog" aria-label="User Profile">
              <div className="profile-title">
                <div className="avatar" aria-hidden="true">
                  AC
                </div>
                <div>
                  <b>Akash C.</b>
                  <span>Cold-Chain Administrator</span>
                </div>
              </div>
              <div className="profile-details">
                <span>
                  Email <b>akash@example.com</b>
                </span>
                <span>
                  Role <b>Operations Lead</b>
                </span>
                <span>
                  Permissions <b>QA Excursion Disposition</b>
                </span>
              </div>
              <button className="logout" onClick={onLogout}>
                ⇥ Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

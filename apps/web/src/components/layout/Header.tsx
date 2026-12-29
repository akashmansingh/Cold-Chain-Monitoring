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
  const [profileOpen, setProfileOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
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
        setProfileOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setProfileOpen(false);
      }
    }

    if (profileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileOpen]);

  return (
    <header className="tailadmin-header">
      {/* Left Area: Toggle & Search Command Bar */}
      <div className="header-left">
        <button
          type="button"
          className="header-icon-btn mobile-menu-btn"
          onClick={onToggleMobileMenu}
          aria-label="Toggle navigation drawer"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="search-command-bar">
          <span className="search-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="search"
            placeholder="Search or type command..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="search-input"
            aria-label="Search cold chain fleet"
          />
          <kbd className="command-kbd" aria-hidden="true">⌘ K</kbd>
        </div>
      </div>

      {/* Right Area: Actions, Notification, Theme, Profile */}
      <div className="header-right">
        {mode === 'demo' && <span className="demo-flag" role="status">Demo data, not live</span>}
        {/* Freshness / Refresh action */}
        <button
          type="button"
          onClick={handleRefreshClick}
          disabled={isRefreshing}
          className="refresh-btn"
          aria-label="Refresh telemetry"
          title="Refresh telemetry"
        >
          <span className={isRefreshing ? 'spin-icon' : ''}>↻</span>
          <span className="refresh-text font-mono">
            {reportingCount !== undefined && totalCount !== undefined
              ? `${reportingCount}/${totalCount} reporting`
              : 'Refresh'}
          </span>
        </button>

        {/* Theme Switcher Button */}
        <button
          type="button"
          className="header-icon-btn theme-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${nextTheme} theme`}
          title={`Switch to ${nextTheme} theme`}
        >
          {theme === 'dark' ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>

        {/* Notification Bell with Active Indicator */}
        <button
          type="button"
          className="header-icon-btn notification-btn"
          aria-label="View system alerts"
          title="Active alerts"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="notification-active-dot" aria-hidden="true" />
        </button>

        {/* User Profile Pill */}
        <div className="profile-wrap" ref={menuRef}>
          <button
            type="button"
            className="user-profile-pill"
            aria-label="Open user profile menu"
            aria-expanded={profileOpen}
            onClick={() => setProfileOpen(!profileOpen)}
          >
            <div className="user-avatar" aria-hidden="true">
              <span className="avatar-text">M</span>
            </div>
            <span className="user-name">Musharof</span>
            <span className="user-chevron" aria-hidden="true">▾</span>
          </button>

          {profileOpen && (
            <div className="profile-menu tailadmin-dropdown" role="dialog" aria-label="User Profile">
              <div className="profile-title">
                <div className="user-avatar large" aria-hidden="true">
                  <span>M</span>
                </div>
                <div>
                  <b>Musharof C.</b>
                  <span>QA & Fleet Supervisor</span>
                </div>
              </div>
              <div className="profile-details">
                <span>Email <b>musharof@coldchain.internal</b></span>
                <span>Role <b>Lead Fleet Operator</b></span>
                <span>Permissions <b>QA Excursion Disposition</b></span>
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

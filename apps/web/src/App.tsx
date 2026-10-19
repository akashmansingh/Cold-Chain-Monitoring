import React, { useEffect, useState } from 'react';
import { Sidebar, type View } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Dashboard } from './pages/Dashboard';
import { Operations } from './pages/Operations';
import { useTelemetry } from './hooks/useTelemetry';

type Theme = 'dark' | 'light';

export default function App() {
  const { data, mode, reload } = useTelemetry();
  const [view, setView] = useState<View>('dashboard');
  const [loggedOut, setLoggedOut] = useState(false);
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem('coldchain-theme') as Theme) || 'dark'
  );

  useEffect(() => {
    localStorage.setItem('coldchain-theme', theme);
    document.documentElement.style.colorScheme = theme;
    document.body.dataset.theme = theme;
  }, [theme]);

  const navigate = (next: View) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loggedOut) {
    return (
      <div className={`signed-out theme-${theme}`}>
        <div>
          <span>✦</span>
          <h1>You’re logged out</h1>
          <p>Your dashboard session has ended.</p>
          <button onClick={() => setLoggedOut(false)}>Return to dashboard</button>
        </div>
      </div>
    );
  }

  const reportingCount = data?.readings.filter(r => r.refrigerator.status !== 'offline').length;
  const totalCount = data?.summary.totalRefrigerators;
  const latestRecordedAt = data?.readings
    .map(r => r.telemetry.recordedAt)
    .filter((t): t is string => Boolean(t))
    .sort()
    .pop();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className={`app theme-${theme}`} id="top">
      {/* Mobile Drawer Overlay */}
      <div
        className={`sidebar-overlay ${mobileMenuOpen ? 'active' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />
      <Sidebar
        activeView={view}
        onNavigate={navigate}
        gatewayHeartbeatIso={latestRecordedAt}
        isGatewayOnline={reportingCount !== undefined ? reportingCount > 0 : true}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      <div className="content">
        <Header
          onRefresh={reload}
          mode={mode}
          theme={theme}
          onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          onLogout={() => setLoggedOut(true)}
          lastUpdatedIso={latestRecordedAt}
          reportingCount={reportingCount}
          totalCount={totalCount}
          onToggleMobileMenu={() => setMobileMenuOpen(prev => !prev)}
        />
        {data ? (
          view === 'dashboard' ? (
            <Dashboard data={data} />
          ) : (
            <Operations view={view} data={data} />
          )
        ) : (
          <div className="loading" role="status">
            Loading secure telemetry…
          </div>
        )}
      </div>
    </div>
  );
}

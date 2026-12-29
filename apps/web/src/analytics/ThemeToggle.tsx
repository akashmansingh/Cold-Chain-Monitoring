import type { CSSProperties } from 'react';

export type ThemeChoice = 'system' | 'light' | 'dark';

const OPTIONS: { value: ThemeChoice; label: string; icon: JSX.Element }[] = [
  { value: 'system', label: 'System theme', icon: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></> },
  { value: 'light', label: 'Light theme', icon: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" /></> },
  { value: 'dark', label: 'Dark theme', icon: <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" /> }
];

export function ThemeToggle({ value, onChange }: { value: ThemeChoice; onChange: (next: ThemeChoice) => void }) {
  return (
    <div className="theme-toggle" role="group" aria-label="Theme"
      style={{ '--active': OPTIONS.findIndex(o => o.value === value) } as CSSProperties}>
      {OPTIONS.map(option => (
        <button key={option.value} type="button" aria-label={option.label} title={option.label}
          aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{option.icon}</svg>
        </button>
      ))}
    </div>
  );
}

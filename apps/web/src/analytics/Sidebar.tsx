import { useEffect, useState, type CSSProperties } from 'react';
import { ThemeToggle, type ThemeChoice } from './ThemeToggle';

export const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'temperature', label: 'Temperature' },
  { id: 'excursions', label: 'Excursions' },
  { id: 'units', label: 'Units' }
] as const;

export function Sidebar({ ready, excursionCount, theme, onThemeChange }: {
  ready: boolean; excursionCount: number | null; theme: ThemeChoice; onThemeChange: (next: ThemeChoice) => void;
}) {
  const [active, setActive] = useState(0);

  // The active section is the last one whose top has passed the upper third of the window.
  useEffect(() => {
    if (!ready) return;
    const update = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = 0;
      SECTIONS.forEach(({ id }, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight / 3) current = i;
      });
      setActive(atEnd && window.scrollY > 0 ? SECTIONS.length - 1 : current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ready]);

  return (
    <aside className="sidebar">
      <p className="brand">Cold chain</p>
      <nav aria-label="Sections" style={{ '--active': active } as CSSProperties}>
        {SECTIONS.map(({ id, label }, i) => (
          <a key={id} href={`#${id}`} aria-current={i === active ? 'location' : undefined}>
            {label}
            {id === 'excursions' && excursionCount ? <span className="count">{excursionCount}</span> : null}
          </a>
        ))}
      </nav>
      <ThemeToggle value={theme} onChange={onThemeChange} />
    </aside>
  );
}

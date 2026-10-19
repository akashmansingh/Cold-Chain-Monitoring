# Cold-Chain Monitoring Dashboard Design System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Overhaul the Cold-Chain Monitoring dashboard frontend and telemetry presentation to align with `DESIGN.md`, ensuring missing or stale data is never masked as safe, implementing clinical-industrial OKLCH design tokens, IBM Plex typography, and an asymmetric operational layout.

**Architecture:** Refactor the telemetry presentation layer and API adapter to enforce strict truthfulness (nullable readings, explicit stale/offline states, real target bounds). Apply an OKLCH semantic token system with Light and Dark themes, integrate IBM Plex Sans/Mono with tabular numerals, and redesign the UI into an asymmetric operations cockpit (compact header, high-priority exception strip, 4-metric unified KPI bar, 7/5 analysis row with responsive trend chart and active exceptions, and a dense, sortable fleet table).

**Tech Stack:** React 18, TypeScript 5.7, Vite 6, Node.js / Express, PostgreSQL (TimescaleDB), CSS Custom Properties (OKLCH color system), SVG charts.

**Spec:** `C:\Work\Projects\Cold Chain Monitoring\DESIGN.md`

## Global Constraints

- Never make missing, stale, or unhealthy telemetry look safe.
- No valid fresh reading means the state is unknown, not safe. Never substitute `0`, a default value, or the last known value as if it were current.
- Preserve existing route definitions, API endpoints (`/dashboard`, `/telemetry`), form field names, and device message contracts without renaming.
- Use IBM Plex Sans for interface text and IBM Plex Mono for device identifiers, MAC addresses, timestamps, and telemetry values.
- Implement OKLCH semantic color tokens from `DESIGN.md` Section 5 for both Light and Dark modes.
- Do not use pure black or pure white; no gradients for application backgrounds or KPI panels.
- All numbers, sensor readings, counts, dates, durations, and table columns must use `font-variant-numeric: tabular-nums`.
- Restrained transitions (120 to 180 ms, ceiling 300 ms), no `transition: all`, no animation on width/height/margin/top/left, respect `prefers-reduced-motion`.
- Meet WCAG AA contrast (4.5:1 body text, 3:1 large text) in both themes. Never rely on color alone for states.
- No em dashes in UI copy or documentation.

## Review Focus

1. **Disconnected/offline node reporting zero:** When a node has no telemetry or is offline, temperature must show `--.-°C` or `Unavailable`, not `0.0°C`.
2. **Stale telemetry masking:** When telemetry timestamp is > 10 minutes old, unit must be classified as `stale` with relative age, not `healthy`.
3. **Contradictory all-clear:** Exception strip and alert empty state must report `X units cannot be verified because telemetry is offline`, never "All monitored units within range" when offline units exist.
4. **Dynamic target limits:** Calculations and target bands must strictly consume configured `targetMinC` and `targetMaxC` per unit/product, never hardcoded 2-8°C.
5. **Empty chart robustness:** When readings are empty or telemetry is unavailable, chart displays an informative empty state instead of broken lines or flat 0°C graphs.

---

### Task 1: Truthful Telemetry Data Contracts & Status Evaluator

**Files:**
- Modify: `apps/web/src/types/telemetry.ts`
- Modify: `apps/web/src/types/refrigerator.ts`
- Modify: `apps/web/src/types/alert.ts`
- Modify: `apps/web/src/services/telemetryApi.ts`
- Create: `apps/web/src/utils/telemetryState.ts`
- Create: `apps/web/src/utils/telemetryState.test.ts`
- Modify: `apps/web/src/services/demoData.ts`
- Modify: `internal/api/services/dashboard.service.ts`

**Interfaces:**
- Consumes: Database schema `telemetry`, `units`, `devices`, `products`, `excursions`
- Produces: `TelemetryReading`, `TelemetryState ('fresh_in_range' | 'fresh_out_of_range' | 'stale' | 'offline' | 'waiting' | 'sensor_fault')`, `determineTelemetryState()`

- [ ] **Step 1: Write unit tests for `determineTelemetryState`**

```typescript
// apps/web/src/utils/telemetryState.test.ts
import { describe, it, expect } from 'vitest';
import { determineTelemetryState } from './telemetryState';

describe('determineTelemetryState', () => {
  const target = { targetMinC: 2, targetMaxC: 8 };

  it('identifies fresh in-range reading', () => {
    const now = Date.now();
    const result = determineTelemetryState({
      temperatureC: 4.5,
      recordedAt: new Date(now - 60_000).toISOString(),
      isNodeOnline: true,
      target
    });
    expect(result.state).toBe('fresh_in_range');
    expect(result.isSafeToDisplay).toBe(true);
  });

  it('identifies fresh out-of-range reading', () => {
    const now = Date.now();
    const result = determineTelemetryState({
      temperatureC: 9.2,
      recordedAt: new Date(now - 60_000).toISOString(),
      isNodeOnline: true,
      target
    });
    expect(result.state).toBe('fresh_out_of_range');
    expect(result.severity).toBe('warning');
  });

  it('identifies stale reading (>10 mins old)', () => {
    const now = Date.now();
    const result = determineTelemetryState({
      temperatureC: 4.5,
      recordedAt: new Date(now - 700_000).toISOString(),
      isNodeOnline: true,
      target
    });
    expect(result.state).toBe('stale');
    expect(result.label).toContain('Stale');
  });

  it('never substitutes 0 for offline node with null temperature', () => {
    const result = determineTelemetryState({
      temperatureC: null,
      recordedAt: null,
      isNodeOnline: false,
      target
    });
    expect(result.state).toBe('offline');
    expect(result.temperatureDisplay).toBe('--.-°C');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run apps/web/src/utils/telemetryState.test.ts`
Expected: FAIL (file or function not found)

- [ ] **Step 3: Implement `determineTelemetryState` and updated TypeScript contracts**

Update `apps/web/src/types/telemetry.ts` and `apps/web/src/types/refrigerator.ts`:
```typescript
// apps/web/src/types/telemetry.ts
export interface Telemetry {
  sensorId: string;
  temperatureC: number | null;
  humidityRh: number | null;
  recordedAt: string | null;
}

export type TelemetryState =
  | 'fresh_in_range'
  | 'fresh_out_of_range'
  | 'stale'
  | 'offline'
  | 'waiting'
  | 'sensor_fault';
```

Implement `apps/web/src/utils/telemetryState.ts`:
```typescript
import type { TelemetryState } from '../types/telemetry';

export interface TelemetryStateInput {
  temperatureC: number | null;
  recordedAt: string | null;
  isNodeOnline: boolean;
  target: { targetMinC: number; targetMaxC: number };
  now?: number;
}

export interface TelemetryStateResult {
  state: TelemetryState;
  label: string;
  temperatureDisplay: string;
  isSafeToDisplay: boolean;
  severity: 'healthy' | 'warning' | 'critical' | 'offline' | 'unknown';
}

export function determineTelemetryState(input: TelemetryStateInput): TelemetryStateResult {
  const { temperatureC, recordedAt, isNodeOnline, target, now = Date.now() } = input;

  if (!isNodeOnline || !recordedAt) {
    return {
      state: 'offline',
      label: 'Offline',
      temperatureDisplay: temperatureC !== null ? `${temperatureC.toFixed(1)}°C (last known)` : '--.-°C',
      isSafeToDisplay: false,
      severity: 'offline'
    };
  }

  const ageMs = now - new Date(recordedAt).getTime();
  const isStale = ageMs > 10 * 60_000;

  if (temperatureC === null) {
    return {
      state: 'waiting',
      label: 'Waiting for reading',
      temperatureDisplay: '--.-°C',
      isSafeToDisplay: false,
      severity: 'unknown'
    };
  }

  if (isStale) {
    return {
      state: 'stale',
      label: 'Stale telemetry',
      temperatureDisplay: `${temperatureC.toFixed(1)}°C`,
      isSafeToDisplay: false,
      severity: 'warning'
    };
  }

  if (temperatureC < target.targetMinC || temperatureC > target.targetMaxC) {
    const isCritical = temperatureC < target.targetMinC - 2 || temperatureC > target.targetMaxC + 2;
    return {
      state: 'fresh_out_of_range',
      label: 'Out of range',
      temperatureDisplay: `${temperatureC.toFixed(1)}°C`,
      isSafeToDisplay: true,
      severity: isCritical ? 'critical' : 'warning'
    };
  }

  return {
    state: 'fresh_in_range',
    label: 'Verified in range',
    temperatureDisplay: `${temperatureC.toFixed(1)}°C`,
    isSafeToDisplay: true,
    severity: 'healthy'
  };
}
```

Update `internal/api/services/dashboard.service.ts` so `temperatureC` is `null` (not 0) when no telemetry exists, and `recordedAt` is not fabricated with `new Date().toISOString()`.
Update `apps/web/src/services/demoData.ts` to ensure `REF-004` (offline) has `temperatureC: null`, `recordedAt: null` or marked offline properly.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run apps/web/src/utils/telemetryState.test.ts`
Expected: PASS

- [ ] **Step 5: Commit changes**
```bash
git add apps/web/src/types apps/web/src/utils/telemetryState.ts apps/web/src/utils/telemetryState.test.ts apps/web/src/services internal/api/services
git commit -m "feat(telemetry): stage 1 - implement truthful telemetry contracts and state evaluator"
```

---

### Task 2: OKLCH Design Tokens & IBM Plex Typography System

**Files:**
- Modify: `apps/web/index.html`
- Modify: `apps/web/src/styles/variables.css`
- Modify: `apps/web/src/styles/themes.css`
- Modify: `apps/web/src/styles/globals.css`

**Interfaces:**
- Produces: CSS custom properties (`--bg-background`, `--bg-surface`, `--text-main`, `--text-muted`, `--border-subtle`, `--brand`, `--critical`, `--warning`, `--success`, `--info`, `--focus-ring`) and typography classes.

- [ ] **Step 1: Update `apps/web/index.html` with IBM Plex fonts**

Add Google Fonts link for IBM Plex Sans (400, 500, 600, 700) and IBM Plex Mono (400, 500, 600) with robust fallback styling in `apps/web/index.html`.

- [ ] **Step 2: Implement OKLCH semantic tokens in `variables.css` and `themes.css`**

Replace old hex variables with `DESIGN.md` Section 5 OKLCH specification:
```css
/* apps/web/src/styles/variables.css */
:root {
  /* Light mode OKLCH defaults */
  --bg-background: oklch(0.975 0.012 205);
  --bg-surface: oklch(0.995 0.004 205);
  --bg-surface-muted: oklch(0.95 0.015 215);
  --text-main: oklch(0.25 0.035 240);
  --text-muted: oklch(0.45 0.025 235);
  --border-subtle: oklch(0.86 0.018 220);
  --brand: oklch(0.38 0.08 185);
  --brand-soft: oklch(0.92 0.035 185);
  --critical: oklch(0.43 0.17 25);
  --critical-soft: oklch(0.95 0.03 25);
  --warning: oklch(0.43 0.12 75);
  --warning-soft: oklch(0.95 0.035 80);
  --success: oklch(0.39 0.11 160);
  --success-soft: oklch(0.93 0.035 160);
  --info: oklch(0.42 0.11 240);
  --info-soft: oklch(0.94 0.025 240);
  --focus-ring: oklch(0.52 0.12 190);

  --font-sans: 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  --ease-restrained: cubic-bezier(0.2, 0.8, 0.2, 1);
  --duration-fast: 140ms;
}

/* Dark mode OKLCH tokens */
body[data-theme='dark'] {
  --bg-background: oklch(0.19 0.025 235);
  --bg-surface: oklch(0.23 0.025 235);
  --bg-surface-muted: oklch(0.27 0.025 235);
  --text-main: oklch(0.93 0.012 205);
  --text-muted: oklch(0.72 0.025 220);
  --border-subtle: oklch(0.37 0.02 225);
  --brand: oklch(0.76 0.10 185);
  --brand-soft: oklch(0.29 0.05 185);
  --critical: oklch(0.76 0.14 25);
  --critical-soft: oklch(0.31 0.08 25);
  --warning: oklch(0.80 0.12 80);
  --warning-soft: oklch(0.31 0.07 80);
  --success: oklch(0.76 0.11 160);
  --success-soft: oklch(0.29 0.06 160);
  --info: oklch(0.76 0.10 240);
  --info-soft: oklch(0.29 0.05 240);
  --focus-ring: oklch(0.78 0.10 190);
}
```

- [ ] **Step 3: Update `globals.css` with typography, tabular numerals, and motion rules**

Apply `font-variant-numeric: tabular-nums` to tables, metrics, chart axes, timestamps.
Add `:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }`.
Add `@media (prefers-reduced-motion: reduce)` rules removing non-essential transitions.

- [ ] **Step 4: Verify typecheck and build**
Run: `npm run typecheck`
Expected: PASS

- [ ] **Step 5: Commit changes**
```bash
git add apps/web/index.html apps/web/src/styles
git commit -m "feat(design): stage 2 - configure OKLCH semantic tokens, IBM Plex typography and motion baseline"
```

---

### Task 3: Status Indicator, Relative Age & Formatting Utilities

**Files:**
- Modify: `apps/web/src/utils/formatTemperature.ts`
- Create: `apps/web/src/utils/formatRelativeAge.ts`
- Create: `apps/web/src/utils/formatRelativeAge.test.ts`
- Modify: `apps/web/src/components/ui/StatusPill.tsx`

**Interfaces:**
- Consumes: `TelemetryStateResult`, ISO date strings
- Produces: `formatRelativeAge(dateIso: string, now?: number)`, robust `formatTemperature(celsius: number | null | undefined)`, accessible `StatusPill`

- [ ] **Step 1: Write unit tests for `formatRelativeAge` and `formatTemperature`**

```typescript
// apps/web/src/utils/formatRelativeAge.test.ts
import { describe, it, expect } from 'vitest';
import { formatRelativeAge } from './formatRelativeAge';
import { formatTemperature } from './formatTemperature';

describe('formatRelativeAge', () => {
  it('formats recent timestamps in seconds or minutes', () => {
    const now = 1700000000000;
    expect(formatRelativeAge(new Date(now - 30_000).toISOString(), now)).toBe('30 sec ago');
    expect(formatRelativeAge(new Date(now - 120_000).toISOString(), now)).toBe('2 min ago');
    expect(formatRelativeAge(new Date(now - 7200_000).toISOString(), now)).toBe('2 hr ago');
  });

  it('handles null or invalid date safely', () => {
    expect(formatRelativeAge(null)).toBe('Never');
    expect(formatRelativeAge('')).toBe('Never');
  });
});

describe('formatTemperature', () => {
  it('formats valid numbers with one decimal point', () => {
    expect(formatTemperature(4.2)).toBe('4.2°C');
    expect(formatTemperature(0)).toBe('0.0°C');
  });

  it('returns unavailable string for null or undefined', () => {
    expect(formatTemperature(null)).toBe('--.-°C');
    expect(formatTemperature(undefined)).toBe('--.-°C');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run apps/web/src/utils/formatRelativeAge.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement `formatRelativeAge`, `formatTemperature`, and update `StatusPill`**

Implement `apps/web/src/utils/formatRelativeAge.ts`:
```typescript
export function formatRelativeAge(dateIso: string | null | undefined, now = Date.now()): string {
  if (!dateIso) return 'Never';
  const timestamp = new Date(dateIso).getTime();
  if (isNaN(timestamp)) return 'Never';
  const diffSec = Math.floor((now - timestamp) / 1000);
  if (diffSec < 5) return 'Just now';
  if (diffSec < 60) return `${diffSec} sec ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hr ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays} d ago`;
}
```

Update `apps/web/src/utils/formatTemperature.ts`:
```typescript
export const formatTemperature = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(value)) {
    return '--.-°C';
  }
  return `${value.toFixed(1)}°C`;
};
```

Update `apps/web/src/components/ui/StatusPill.tsx` with accessible semantic badge:
```tsx
import type { TelemetryState } from '../../types/telemetry';

interface StatusPillProps {
  status: string;
  telemetryState?: TelemetryState;
  labelOverride?: string;
}

export function StatusPill({ status, telemetryState, labelOverride }: StatusPillProps) {
  const displayLabel = labelOverride || (
    telemetryState === 'stale' ? 'Stale telemetry' :
    telemetryState === 'offline' ? 'Offline' :
    telemetryState === 'fresh_out_of_range' ? 'Out of range' :
    telemetryState === 'fresh_in_range' ? 'Verified in range' :
    status === 'critical' ? 'Critical' :
    status === 'warning' ? 'Warning' :
    status === 'offline' ? 'Offline' :
    'Normal'
  );

  const toneClass = (
    telemetryState === 'offline' || status === 'offline' ? 'status-offline' :
    telemetryState === 'stale' ? 'status-stale' :
    telemetryState === 'fresh_out_of_range' || status === 'critical' ? 'status-critical' :
    status === 'warning' ? 'status-warning' :
    'status-success'
  );

  return (
    <span className={`status-pill ${toneClass}`} role="status">
      <span className="status-dot" aria-hidden="true" />
      <span className="status-text">{displayLabel}</span>
    </span>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run apps/web/src/utils/formatRelativeAge.test.ts`
Expected: PASS

- [ ] **Step 5: Commit changes**
```bash
git add apps/web/src/utils apps/web/src/components/ui/StatusPill.tsx
git commit -m "feat(ui): stage 3 - implement relative age, safe temperature formatting and accessible status pills"
```

---

### Task 4: Operations Header & Truthful Exception Strip

**Files:**
- Modify: `apps/web/src/components/layout/Header.tsx`
- Create: `apps/web/src/components/dashboard/ExceptionStrip.tsx`
- Create: `apps/web/src/components/dashboard/ExceptionStrip.test.tsx`
- Modify: `apps/web/src/App.tsx`

**Interfaces:**
- Consumes: `DashboardData`, `onRefresh`, `mode`, `theme`, `onToggleTheme`, `onLogout`
- Produces: Height-constrained Header (~64px) with viewport-bounded account menu, and dynamic ExceptionStrip.

- [ ] **Step 1: Write unit tests for `ExceptionStrip`**

```tsx
// apps/web/src/components/dashboard/ExceptionStrip.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { ExceptionStrip } from './ExceptionStrip';

describe('ExceptionStrip', () => {
  it('renders critical alert when units are out of range', () => {
    render(<ExceptionStrip outOfRangeCount={2} offlineCount={0} totalCount={4} />);
    expect(screen.getByRole('alert')).toHaveTextContent(/2 units currently out of range/i);
  });

  it('renders offline warning when units cannot be verified', () => {
    render(<ExceptionStrip outOfRangeCount={0} offlineCount={1} totalCount={4} />);
    expect(screen.getByRole('alert')).toHaveTextContent(/1 unit cannot be verified because telemetry is offline/i);
  });

  it('renders verified normal status only when all units are healthy and fresh', () => {
    render(<ExceptionStrip outOfRangeCount={0} offlineCount={0} totalCount={4} />);
    expect(screen.getByText(/All monitored units have fresh readings within configured limits/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run apps/web/src/components/dashboard/ExceptionStrip.test.tsx`
Expected: FAIL

- [ ] **Step 3: Implement `ExceptionStrip` and redesign `Header.tsx`**

Implement `apps/web/src/components/dashboard/ExceptionStrip.tsx`:
```tsx
import React from 'react';

interface ExceptionStripProps {
  outOfRangeCount: number;
  offlineCount: number;
  totalCount: number;
  error?: string | null;
}

export function ExceptionStrip({ outOfRangeCount, offlineCount, totalCount, error }: ExceptionStripProps) {
  if (error) {
    return (
      <div className="exception-strip strip-error" role="alert">
        <span className="strip-badge">SYSTEM ERROR</span>
        <span className="strip-msg">Telemetry service connection failed. Attempting automatic reconnection.</span>
      </div>
    );
  }

  if (outOfRangeCount > 0) {
    return (
      <div className="exception-strip strip-critical" role="alert">
        <span className="strip-badge">CRITICAL EXCURSION</span>
        <span className="strip-msg">{outOfRangeCount} of {totalCount} monitored {totalCount === 1 ? 'unit is' : 'units are'} out of safe temperature range. Immediate QA disposition required.</span>
      </div>
    );
  }

  if (offlineCount > 0) {
    return (
      <div className="exception-strip strip-warning" role="alert">
        <span className="strip-badge">COMMUNICATIONS ATTENTION</span>
        <span className="strip-msg">{offlineCount} {offlineCount === 1 ? 'unit cannot' : 'units cannot'} be verified because telemetry is offline or stale.</span>
      </div>
    );
  }

  return (
    <div className="exception-strip strip-success" role="status">
      <span className="strip-badge">FLEET NORMAL</span>
      <span className="strip-msg">All {totalCount} monitored units have fresh readings within configured limits.</span>
    </div>
  );
}
```

Redesign `apps/web/src/components/layout/Header.tsx`:
- Restrain height to ~64px.
- Use eyebrow `OPERATIONS`, title `Cold-chain monitoring`.
- Show freshness indicator with confirmed timestamp and reporting ratio (`X of Y reporting`).
- Provide explicit action text `↻ Refresh telemetry`.
- Account menu with boundary protection: anchored inside viewport, closes on click outside or escape key, never extends off-screen.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run apps/web/src/components/dashboard/ExceptionStrip.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit changes**
```bash
git add apps/web/src/components/layout/Header.tsx apps/web/src/components/dashboard/ExceptionStrip.tsx apps/web/src/components/dashboard/ExceptionStrip.test.tsx
git commit -m "feat(ui): stage 4 - implement compact header and truthful exception strip"
```

---

### Task 5: Overview KPI Metric Bar & Asymmetric Analysis Row (Chart & Exceptions)

**Files:**
- Modify: `apps/web/src/components/ui/MetricCard.tsx`
- Modify: `apps/web/src/components/dashboard/TemperatureChart.tsx`
- Modify: `apps/web/src/components/alerts/AlertList.tsx`
- Modify: `apps/web/src/pages/Dashboard/index.tsx`

**Interfaces:**
- Consumes: `DashboardData`
- Produces: 4-metric unified KPI strip, responsive 7-col `TemperatureChart` with configured limits and empty states, 5-col `AlertList` with prioritized exceptions.

- [ ] **Step 1: Refactor `MetricCard.tsx` into a unified KPI bar component**

Update `MetricCard.tsx` to support the aligned KPI strip with thin vertical separators:
Columns in order specified by `DESIGN.md` Section 3:
1. `Out of range` (styled with critical accent if value > 0)
2. `Offline or stale` (styled with warning accent if value > 0)
3. `Verified in range` (styled with success accent)
4. `Monitored units` (total count with scope note)

- [ ] **Step 2: Re-architect `TemperatureChart.tsx`**

Fix the chart so it:
1. Reads the configured `targetMinC` and `targetMaxC` for the selected unit/product, dynamically calculating the shaded target band (NOT hardcoding 2-8°C).
2. Distinguishes actual chronological points for reporting units from offline units.
3. Renders a clear empty state (`Waiting for valid telemetry` / `No sensor data recorded in this window`) when no valid readings exist, instead of drawing misleading 0°C lines.
4. Includes accessible tooltips and labels showing exact timestamp, reading, and status.

- [ ] **Step 3: Update `AlertList.tsx` (Active Exceptions)**

Fix `AlertList.tsx` so it:
1. Sorts critical unresolved excursions first, followed by communications/offline alerts.
2. Displays affected unit, observed value, configured target threshold, detection timestamp.
3. Provides explicit action buttons: `Review excursion` and `Check node`.
4. Shows truthful empty state: only displays "All units within range" when zero offline units exist!

- [ ] **Step 4: Update `apps/web/src/pages/Dashboard/index.tsx`**

Integrate the `ExceptionStrip`, the unified 4-metric KPI row, and the asymmetric 7/5 analysis grid layout.

- [ ] **Step 5: Verify typecheck and tests**
Run: `npm run typecheck`
Expected: PASS

- [ ] **Step 6: Commit changes**
```bash
git add apps/web/src/components/ui/MetricCard.tsx apps/web/src/components/dashboard/TemperatureChart.tsx apps/web/src/components/alerts/AlertList.tsx apps/web/src/pages/Dashboard/index.tsx
git commit -m "feat(ui): stage 5 - implement unified KPI row and asymmetric analysis chart and alerts"
```

---

### Task 6: Fleet Telemetry Comparison Table & Sidebar Navigation

**Files:**
- Modify: `apps/web/src/components/dashboard/ReadingsTable.tsx`
- Modify: `apps/web/src/components/layout/Sidebar.tsx`
- Modify: `apps/web/src/pages/Operations/index.tsx`

**Interfaces:**
- Consumes: `DashboardData['readings']`, `activeView`, `onNavigate`
- Produces: Accessible sortable fleet table with exceptions sorted first, and refined sidebar with live gateway heartbeat.

- [ ] **Step 1: Redesign `ReadingsTable.tsx`**

- Full-width dense comparison surface.
- Operational default: sorts exceptions (out of range, offline, stale) to the top of the table.
- Real `<table>` elements with accessible `th` headers.
- Table columns:
  - Unit (Name, ID, location)
  - Telemetry State (Accessible `StatusPill`)
  - Current Reading (Exact temperature + relative freshness indicator; if offline, displays `--.-°C` with `No fresh reading` caption)
  - Configured Target Range (e.g. `2.0 to 8.0°C`)
  - Owning ESP32 Node (Node Name, MAC address in IBM Plex Mono)
  - Last Seen (Relative age `X min ago` with exact ISO timestamp tooltip)
  - Actions (`Inspect`, `Excursion log`)

- [ ] **Step 2: Update `Sidebar.tsx` and Gateway Heartbeat**

- Sidebar width 224-240px.
- Subtle tinted active nav button with fine accent indicator.
- Gateway health indicator displaying actual heartbeat freshness (`Mesh Gateway · Heartbeat 24s ago`), not merely an unconditional green circle.
- Accessible navigation links and keyboard support.

- [ ] **Step 3: Update `Operations/index.tsx`**

Ensure `ResourceTable` on the operations view uses the same truthful formatting, tabular numbers, and accessible table structures.

- [ ] **Step 4: Verify typecheck**
Run: `npm run typecheck`
Expected: PASS

- [ ] **Step 5: Commit changes**
```bash
git add apps/web/src/components/dashboard/ReadingsTable.tsx apps/web/src/components/layout/Sidebar.tsx apps/web/src/pages/Operations/index.tsx
git commit -m "feat(ui): stage 6 - implement dense fleet comparison table and truthful gateway sidebar"
```

---

### Task 7: Responsive Layout, Accessibility & Motion Polish

**Files:**
- Modify: `apps/web/src/styles/globals.css`
- Modify: `apps/web/src/styles/themes.css`
- Modify: `apps/web/src/App.tsx`

**Interfaces:**
- Produces: Fully responsive mobile drawer, WCAG AA verified contrast, restrained transitions.

- [ ] **Step 1: Add mobile responsive rules for top bar and navigation drawer**
Add mobile header toggle button and accessible sliding drawer for viewports under 768px, ensuring all navigation destinations and labels are available.

- [ ] **Step 2: Enforce restrained motion rules and accessibility audits**
Audit CSS for `transition: all` and remove them; ensure all hover/active transitions are 120-180ms with `cubic-bezier(0.2, 0.8, 0.2, 1)`.
Add `@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }`.

- [ ] **Step 3: Verify light and dark mode contrast**
Ensure body text meets 4.5:1 and badges/controls meet 3:1 in both light mode and dark mode.

- [ ] **Step 4: Build and test full application**
Run: `npm run typecheck && npm run build`
Expected: PASS with 0 errors.

- [ ] **Step 5: Commit changes**
```bash
git add apps/web/src/styles apps/web/src/App.tsx
git commit -m "feat(ui): stage 7 - polish responsive layout, accessibility contrast and motion constraints"
```

---

### Task 8: End-to-End Simulation & Verification Against `DESIGN.md` Pre-Flight Audit

**Files:**
- Modify: `scripts/simulate.ts`
- Run: `npm run simulate`
- Run: `npm run dev` verification

- [x] **Step 1: Update `scripts/simulate.ts` to test all scenarios from `DESIGN.md`**
Verify the simulator tests:
1. Normal fresh readings.
2. Mains lost / fridge heating up (excursion triggered).
3. Disconnected / offline node (verifying dashboard never displays 0°C or safe state).
4. Recovery with latched excursion (verifying event remains latched).

- [x] **Step 2: Run `npm run simulate` and check database and API outputs**
Verify via `scripts/simulate.ts` that the database records and `/dashboard` response match truthful contracts.

- [x] **Step 3: Run full pre-flight audit checklist from Section 10 of `DESIGN.md`**
Check each item:
- Disconnected device cannot produce all-clear.
- Missing/stale telemetry never represented as zeroes.
- Configured limits respected.
- Tabular numerals active.
- Light and Dark modes tested.

- [x] **Step 4: Final verification commit**
```bash
git add scripts/simulate.ts internal/database/seed.ts .gitignore
git commit -m "test: stage 8 - verify end-to-end simulation against DESIGN.md pre-flight criteria"
```

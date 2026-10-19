# TailAdmin Logistics Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Overhaul the Cold Chain Monitoring web application to adopt the TailAdmin Logistics Dashboard layout and visual design (referencing the provided TailAdmin template), while preserving truthful telemetry principles and strict data integrity.

**Architecture:** Build a modular TailAdmin UI component hierarchy including branded sidebar navigation, command search header, 4-card metric strip, an asymmetric 8/4 grid featuring a grouped delivery statistics chart, compliance sparkline, active delivery vehicle card, live tracking route stepper card, and a filtered delivery activities table.

**Tech Stack:** React 19, TypeScript, CSS Custom Properties (OKLCH tokens, TailAdmin palette), IBM Plex Sans & IBM Plex Mono typography, SVG illustrations, Node.js built-in test runner (`tsx --test`).

**Spec:** `docs/superpowers/specs/2026-10-19-tailadmin-dashboard-design.md`

## Global Constraints

- Never mask missing or offline telemetry as zeroes (`0.0°C`); disconnected nodes must display `--.-°C` with an explicit `Offline` state.
- Dynamic target limits per product/unit must be strictly respected (e.g., insulin 2.0 to 6.0°C; vaccines 2.0 to 8.0°C).
- Latched excursions require explicit QA disposition and never clear automatically when temperature returns to normal.
- Tabular numerals (`font-variant-numeric: tabular-nums`) must be used for all metrics, numbers, MAC addresses, and temperatures.
- No em dashes (`—`) in UI copy or documentation.
- Maintain atomic git commits for each stage and feature.

## Review Focus

1. Disconnected/offline devices must never produce an all-clear or display `0.0°C` in the TailAdmin cards, chart, or activities table.
2. Filter tabs in the Delivery Activities table must accurately partition units without hiding offline units in the default view.
3. Live tracking milestone stepper must gracefully handle pending handovers without throwing date parsing errors.
4. Chart empty states must render when no valid telemetry exists rather than drawing misleading baseline points.
5. Search bar keyboard shortcut (`⌘K` / `Ctrl+K`) and responsive mobile drawer must operate smoothly without causing horizontal overflow.

---

### Task 1: TailAdmin Shell Styling, Sidebar Hierarchy & Command Header

**Files:**
- Modify: `apps/web/src/styles/variables.css`
- Modify: `apps/web/src/styles/themes.css`
- Modify: `apps/web/src/styles/globals.css`
- Modify: `apps/web/src/components/layout/Sidebar.tsx`
- Modify: `apps/web/src/components/layout/Header.tsx`

**Interfaces:**
- Consumes: `DashboardData['summary']`, `theme`, `onToggleTheme`, `mode`, `onRefresh`
- Produces: TailAdmin brand sidebar with nested `MENU` -> `Dashboard` -> `Logistics` (active) and `SUPPORT` groups, and top operations header with search command input (`⌘K`), notification badge, and profile menu.

- [x] **Step 1: Update design tokens in `variables.css` and `themes.css` for TailAdmin palette**
Add TailAdmin primary brand accents (`#3c50e0`), rounded-2xl radii (`16px`), soft card shadows (`0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)`), and slate borders.

- [x] **Step 2: Update `Sidebar.tsx` to match TailAdmin sidebar structure**
Implement:
- TailAdmin emblem logo (three vertical blue rounded bars) with title `TailAdmin` and subtitle `ColdChain Monitor`.
- Group `MENU`:
  - `Dashboard` collapsible group:
    - `Logistics` (active highlighted item with `#eff6ff` light-blue background, primary text `#3c50e0`)
    - `Analytics`
    - `Fleet Cold Rooms`
    - `Excursion Registry`
  - `Shipments & Custody` with `NEW` pill tag
  - `IoT Gateways` with live heartbeat badge
  - `Audit & Compliance`
- Group `SUPPORT`:
  - `Documentation`
  - `Calibrations`

- [x] **Step 3: Update `Header.tsx` to match TailAdmin top navigation**
Implement:
- Sidebar toggle button with rounded border.
- Unified search command bar with placeholder `Search or type command...` and keyboard shortcut badge `⌘ K`.
- Action cluster on right:
  - Theme toggle (circular bordered button with moon/sun icon).
  - Notification bell button with active alert indicator dot and tooltip.
  - User profile pill: Round avatar photo, user name `Musharof`, role caption `QA & Fleet Lead`, and chevron.

- [x] **Step 4: Run typecheck and verify styling**
Run: `npm run typecheck`
Expected: PASS

- [x] **Step 5: Commit changes**
```bash
git add apps/web/src/styles apps/web/src/components/layout/Sidebar.tsx apps/web/src/components/layout/Header.tsx
git commit -m "feat(ui): stage 1 - implement tailadmin shell, sidebar hierarchy, and command header"
```

---

### Task 2: TailAdmin Top Metric Cards

**Files:**
- Create: `apps/web/src/components/dashboard/TailAdminMetricCard.tsx`
- Create: `apps/web/src/components/dashboard/TailAdminMetricCard.test.ts`
- Modify: `apps/web/src/components/dashboard/OverviewMetrics.tsx`

**Interfaces:**
- Consumes: `DashboardData['summary']`, `DashboardData['readings']`
- Produces: 4-card TailAdmin metric row with rounded-2xl cards, icon in rounded-xl container, bold value, caption, and delta badge.

- [x] **Step 1: Write unit tests for `TailAdminMetricCard`**
Write tests covering:
- Correct value, label, and delta display.
- Accent styling for positive/negative/warning deltas.
- Safe rendering when values are zero or null.

- [x] **Step 2: Run test to verify it fails**
Run: `npm test`
Expected: FAIL (missing component)

- [x] **Step 3: Implement `TailAdminMetricCard.tsx`**
Create the component with:
- `icon`: ReactNode
- `iconBg`: string
- `value`: string | number
- `label`: string
- `delta`: string
- `deltaType`: 'positive' | 'negative' | 'neutral' | 'attention'

- [x] **Step 4: Update `OverviewMetrics.tsx` to render the 4 TailAdmin cards**
1. `Total Monitored Units` (packaging box icon, count, `+100% active`)
2. `Shipments in Transit` (truck icon, count, `On-route`)
3. `Verified In-Range` (shield-check icon, count, `Stable`)
4. `Exceptions & Offline` (alert-circle icon, count, `Needs Attention`)

- [x] **Step 5: Run tests and verify they pass**
Run: `npm test`
Expected: PASS

- [x] **Step 6: Commit changes**
```bash
git add apps/web/src/components/dashboard/TailAdminMetricCard.tsx apps/web/src/components/dashboard/TailAdminMetricCard.test.ts apps/web/src/components/dashboard/OverviewMetrics.tsx
git commit -m "feat(ui): stage 2 - implement tailadmin top metric cards with truthful indicators"
```

---

### Task 3: Telemetry & Delivery Statistics Grouped Chart

**Files:**
- Modify: `apps/web/src/components/dashboard/TemperatureChart.tsx`

**Interfaces:**
- Consumes: `DashboardData['readings']`, `selectedUnitId`, `onSelectUnit`
- Produces: TailAdmin "Delivery Statistics" card styling with title, subtitle, time range dropdown (`Live`, `24 Hours`, `Monthly`), dual legend, and column/bar grouped temperature comparison against target bands.

- [x] **Step 1: Update `TemperatureChart.tsx` with TailAdmin Delivery Statistics layout**
- Add header with title `Delivery & Telemetry Statistics`, subtitle `Total sensor samples across monitored fleet`.
- Add time range selector button (`Monthly` / `Live` / `24 Hours`).
- Add dual legend: `Shipment Target Band` (light blue) and `Measured Temperature` (dark blue).
- Render responsive bar/column visualization with dynamic product target limits and breach highlights.
- Keep truthful empty state when node is offline or has no data.

- [x] **Step 2: Verify typecheck and tests**
Run: `npm run typecheck && npm test`
Expected: PASS

- [x] **Step 3: Commit changes**
```bash
git add apps/web/src/components/dashboard/TemperatureChart.tsx
git commit -m "feat(ui): stage 3 - implement tailadmin delivery statistics telemetry chart"
```

---

### Task 4: Middle Split Cards - Compliance Sparkline & Active Delivery Vehicles

**Files:**
- Create: `apps/web/src/components/dashboard/ComplianceCard.tsx`
- Create: `apps/web/src/components/dashboard/DeliveryVehiclesCard.tsx`

**Interfaces:**
- Consumes: `DashboardData`
- Produces:
  - `ComplianceCard`: Total compliance score (e.g. `99.2% In-Range`), samples count (`9,258`), smooth green SVG sparkline, and 3-dot menu.
  - `DeliveryVehiclesCard`: Operating vehicle count (`29 Vehicles`), `(●) On-route` status pill with pulse dot, and cold-chain refrigerated truck SVG illustration.

- [x] **Step 1: Implement `ComplianceCard.tsx`**
Create component with:
- Header: `Total cold chain integrity`, 3-dot overflow menu.
- Large stat: `99.2% In-Range`.
- Sub-stat: `Shipped quantities / samples: 9,258`.
- Inline smooth SVG sparkline curve.

- [x] **Step 2: Implement `DeliveryVehiclesCard.tsx`**
Create component with:
- Header: `Delivery Vehicles`, subtitle `Vehicles operating on the road`, 3-dot menu.
- Large stat: `29`.
- Subtitle: `+3.85% than last Week`.
- Status pill: `(●) On-route`.
- Realistic cold-chain delivery vehicle SVG graphic on the right side.

- [x] **Step 3: Verify typecheck**
Run: `npm run typecheck`
Expected: PASS

- [x] **Step 4: Commit changes**
```bash
git add apps/web/src/components/dashboard/ComplianceCard.tsx apps/web/src/components/dashboard/DeliveryVehiclesCard.tsx
git commit -m "feat(ui): stage 4 - implement compliance sparkline and delivery vehicles cards"
```

---

### Task 5: Tracking Delivery & Live Route Timeline Card

**Files:**
- Create: `apps/web/src/components/dashboard/TrackingDeliveryCard.tsx`
- Create: `apps/web/src/components/dashboard/TrackingDeliveryCard.test.ts`

**Interfaces:**
- Consumes: `DashboardData['readings']`
- Produces: TailAdmin "Tracking Delivery" card with embedded route map preview, tracking ID (`#28745-72809bjk`), 3-step vertical delivery milestone timeline, and custodian contact card.

- [x] **Step 1: Write unit tests for `TrackingDeliveryCard`**
Test that:
- Tracking ID is displayed in monospace format.
- Milestones render with correct timestamps and status icons.
- Courier contact row renders with call and chat action triggers.

- [x] **Step 2: Run test to verify it fails**
Run: `npm test`
Expected: FAIL (missing component)

- [x] **Step 3: Implement `TrackingDeliveryCard.tsx`**
Create component with:
- Header: `Tracking Delivery`, subtitle `Last viewed delivery history`, 3-dot menu.
- Embedded vector map preview with styled road network, location markers (`Pimjo / Nairobi`, `VATARA / Mombasa`), and route path.
- Tracking info: `#28745-72809bjk` in IBM Plex Mono, `In Transit` badge.
- 3-step milestone stepper:
  1. Picked up (`12 Apr 2028 · 12:54`)
  2. In Transit (`12 Apr 2028 · 12:58`)
  3. Delivered / Clinic Handover (`13 Apr 2028 · --:--`)
- Courier card: Avatar photo, name `Devid Walthen`, role `Lead Courier`, message and phone icon action buttons.

- [x] **Step 4: Run tests and verify they pass**
Run: `npm test`
Expected: PASS

- [x] **Step 5: Commit changes**
```bash
git add apps/web/src/components/dashboard/TrackingDeliveryCard.tsx apps/web/src/components/dashboard/TrackingDeliveryCard.test.ts
git commit -m "feat(ui): stage 5 - implement tracking delivery card with map preview and route stepper"
```

---

### Task 6: Delivery & Telemetry Activities Table with Filter Tabs

**Files:**
- Modify: `apps/web/src/components/dashboard/ReadingsTable.tsx`

**Interfaces:**
- Consumes: `DashboardData['readings']`
- Produces: TailAdmin "Delivery Activities" card with filter tabs (`All`, `In-Transit`, `Verified In-Range`, `Excursions`, `Offline`), row checkboxes, and dense fleet comparison table.

- [x] **Step 1: Update `ReadingsTable.tsx` to match TailAdmin Delivery Activities**
- Add card header with title `Delivery Activities`, subtitle `Track your recent shipping and sensor activities`.
- Add filter pill tabs on right: `All`, `In-Transit`, `Verified In-Range`, `Excursions`, `Offline` plus a `Filter` button with slider icon.
- Implement tab filtering logic:
  - `All`: All units
  - `In-Transit`: Units in transit (e.g. `Truck 42`, `Transit Bag D`)
  - `Verified In-Range`: Fresh units within target limits
  - `Excursions`: Units with active warnings or critical excursions
  - `Offline`: Disconnected units with `--.-°C`
- Add selection checkboxes for batch actions.
- Preserve truthful temperature formatting (`--.-°C` for null values) and IBM Plex Mono MAC addresses.

- [x] **Step 2: Verify typecheck and tests**
Run: `npm test && npm run typecheck`
Expected: PASS

- [x] **Step 3: Commit changes**
```bash
git add apps/web/src/components/dashboard/ReadingsTable.tsx
git commit -m "feat(ui): stage 6 - implement delivery activities table with category filter tabs"
```

---

### Task 7: Dashboard Assembly, Responsive Polish & Verification

**Files:**
- Modify: `apps/web/src/pages/Dashboard/index.tsx`
- Modify: `apps/web/src/App.tsx`
- Modify: `apps/web/src/styles/globals.css`

**Interfaces:**
- Produces: Complete TailAdmin Logistics Dashboard page layout assembling all components, verified with responsive layout and 0 TypeScript errors.

- [x] **Step 1: Assemble full layout in `apps/web/src/pages/Dashboard/index.tsx`**
Layout structure:
- Top: `OverviewMetrics` (4 TailAdmin metric cards)
- Main Asymmetric Grid:
  - Left (8 cols):
    - `TemperatureChart` (Delivery Statistics)
    - Split row: `ComplianceCard` (4 cols) + `DeliveryVehiclesCard` (4 cols)
  - Right (4 cols):
    - `TrackingDeliveryCard` (Map, Stepper, Courier)
- Bottom:
  - `ReadingsTable` (Delivery Activities Table with Filter Tabs)

- [x] **Step 2: Polish responsive rules in `globals.css`**
Ensure mobile drawer, 2-column to 1-column responsive collapse on tablets/phones, and no horizontal scroll overflows.

- [x] **Step 3: Run full verification suite**
Run: `npm test && npm run typecheck && npm run build`
Expected: ALL PASS with 0 errors.

- [x] **Step 4: Commit changes**
```bash
git add apps/web/src/pages/Dashboard/index.tsx apps/web/src/App.tsx apps/web/src/styles/globals.css
git commit -m "feat(ui): stage 7 - integrate tailadmin logistics dashboard layout and verify responsive behavior"
```

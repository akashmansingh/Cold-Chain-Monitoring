# TailAdmin Logistics Dashboard Design Specification

## 1. Overview & Objective

This specification details the frontend architecture and user interface transformation for the Cold Chain Monitoring platform to adopt the **TailAdmin Logistics Dashboard** layout and visual language (referencing the provided TailAdmin template).

The goal is to deliver an enterprise-grade logistics and monitoring dashboard with TailAdmin's clean aesthetics, spacious rounded cards, and modular component hierarchy, while strictly preserving our **Truthful Telemetry** guarantees:
- Disconnected or missing telemetry must display `--.-°C` with an explicit `Offline` or `Stale` state. Missing data is never coerced to `0.0°C` or treated as normal.
- Target temperature limits are dynamic per unit/product (e.g., insulin 2.0 to 6.0°C; vaccines 2.0 to 8.0°C).
- Latched excursions require explicit QA disposition and never clear automatically when temperature returns to normal.
- Tabular numerals (`tnum`) are used across all metrics, timestamps, and readings.

---

## 2. Layout & Shell Architecture

### 2.1 Navigation Sidebar (`Sidebar.tsx`)
- **Brand Header**: TailAdmin emblem icon (three blue rounded bars) with wordmark **TailAdmin ColdChain**.
- **Menu Categorization**:
  - `MENU`
    - `Dashboard` (expandable group, default open):
      - `Logistics` (active highlighted item with subtle brand-blue background `#eff6ff` or OKLCH equivalent, blue icon, blue label)
      - `Analytics`
      - `Fleet Cold Rooms`
      - `Excursion Registry`
    - `Shipments & Custody` (with `NEW` pill tag)
    - `IoT Gateways` (with live heartbeat indicator `ESP-NOW · 24s ago`)
    - `Audit & Compliance` (WORM hash-chain ledger logs)
  - `SUPPORT`
    - `Documentation`
    - `Hardware Calibrations`
- **Responsive Drawer**: Toggleable via topbar hamburger; slides smoothly on screens `< 1024px` with a backdrop overlay.

### 2.2 Top Operations Header (`Header.tsx`)
- **Left**:
  - Sidebar toggle button (with rounded border and hamburger icon).
  - Search command bar: `Search or type command...` with keyboard shortcut badge `⌘ K`.
- **Right**:
  - Dark / Light mode toggle button (circular bordered button with moon/sun icon).
  - Notifications bell button with active alert indicator dot (opens popover displaying active critical excursions and node offline alerts).
  - User profile menu: Round user avatar, name (`Musharof`), role caption (`QA & Fleet Lead`), and chevron indicator.

---

## 3. Main Dashboard Components

### 3.1 Top Metric Cards (`TailAdminMetricCard.tsx` / `OverviewMetrics.tsx`)
Four high-contrast cards in a 4-column responsive grid:
1. **Total Monitored Units**:
   - Icon: Rounded square with packaging box icon (`#3b82f6` accent).
   - Value: `4 Units` (or fleet total from API).
   - Caption: `Total Cold-Chain Units`.
   - Badge: `+100% active` (green pill badge).
2. **Orders / Shipments in Transit**:
   - Icon: Rounded square with transit delivery truck icon (`#10b981` accent).
   - Value: `2 Units` (Truck 42 & Transit Bag D).
   - Caption: `Active Shipments`.
   - Badge: `On-route` (green pill badge).
3. **Verified In-Range**:
   - Icon: Rounded square with cold shield / check icon (`#0284c7` accent).
   - Value: `2 Units` (Truck 42 & Mombasa Clinic).
   - Caption: `Within Dynamic Limits`.
   - Badge: `Stable` (green pill badge).
4. **Exceptions & Offline**:
   - Icon: Rounded square with warning / disconnect icon (`#ef4444` accent).
   - Value: `2 Units` (1 Critical Excursion, 1 Offline).
   - Caption: `Action Required`.
   - Badge: `Needs Attention` (red/amber pill badge).

### 3.2 Asymmetric Analysis Row (8 Columns Left / 4 Columns Right)

#### Left Column (8 cols):
1. **Telemetry & Delivery Statistics Card**:
   - Header: Title `Telemetry & Delivery Statistics`, subtitle `Continuous sensor sampling across monitored fleet`.
   - Time Range Selector: Dropdown selector with options `Live`, `24 Hours`, `Monthly`.
   - Dual Legend:
     - `Shipment Target Band` (light blue bar/indicator)
     - `Recorded Temperature` (vibrant blue bar/line)
   - Visual Representation: Clean column / bar visualization illustrating hourly/sampled temperatures against dynamic product upper/lower thresholds, with highlighted excursion spikes.
2. **Middle Split Row (Two 4-col Cards)**:
   - **Card A: Cold-Chain Integrity & Exposure**:
     - Large metric: `99.2% In-Range`.
     - Sub-metric: `9,258 readings logged`.
     - Mini SVG Sparkline: Smooth green trend line showing continuous adherence.
     - Context menu: Three-dot overflow button.
   - **Card B: Delivery Vehicles / Active Units**:
     - Large metric: `29 Active Units`.
     - Sub-metric: `Vehicles operating on the road`.
     - Status badge: `(●) On-route` with subtle pulse dot.
     - Graphic: Clean cold-chain refrigerated carrier illustration on the right side.

#### Right Column (4 cols):
1. **Real-Time Tracking Delivery Card**:
   - Header: Title `Tracking Delivery`, subtitle `Live route & temperature progression`, 3-dot overflow menu.
   - Embedded Map Preview: SVG vector / map card simulating active courier route (origin to destination, route line, location pins).
   - Tracking Information:
     - Tracking ID: `#28745-72809bjk` in IBM Plex Mono.
     - Status Badge: `In Transit` (green pill badge).
   - Stepper / Milestone Timeline:
     - Step 1: Picked up (Nairobi Central Cold Store · 12:54 · Normal 4.2°C).
     - Step 2: In Transit (Mombasa Highway Gateway Hub · 12:58 · Excursion Warning 10.2°C).
     - Step 3: Destination Handover (Mombasa District Clinic · Pending QA Signoff).
   - Custody Contact Row:
     - Avatar photo, courier name `Devid Walthen`, role `Lead Courier`.
     - Action icon buttons: Chat bubble and direct phone call.

### 3.3 Bottom Full-Width Table ("Delivery & Telemetry Activities")
- **Header**:
  - Title `Delivery & Telemetry Activities`.
  - Subtitle `Track real-time shipment status, sensor health, and temperature excursions`.
  - Filter Tabs: `All`, `In-Transit`, `Verified In-Range`, `Excursions`, `Offline`.
  - Action Button: `Filter` button with slider icon.
- **Table Structure**:
  - Checkbox selection column.
  - `Unit / Order ID`: Unit name and ID (e.g., `Truck 42`, `#324112`).
  - `Category`: Product name & lot (e.g., `Measles Vaccine`, `Insulin Glargine`).
  - `Location`: Current facility or transit state (`Transit`, `Nairobi Depot`, `Mombasa Clinic`).
  - `Last Seen / Arrival`: Relative age (`Just now`, `5 min ago`) with exact tooltip.
  - `Hardware Node`: MAC address in IBM Plex Mono.
  - `Temperature`: Exact reading (`4.2°C`) or `--.-°C` if offline.
  - `Status`: Accessible `StatusPill` (`In-Transit`, `Verified In-Range`, `Excursion`, `Offline`).
  - Row actions: `Inspect` and `Excursion Log`.

---

## 4. Design Tokens & Styling Architecture

- Card styling:
  - Radius: `16px` (`rounded-2xl`).
  - Background: Pure card surface (`--color-surface-card`).
  - Border: Subtle slate border (`border border-slate-150` / `border-slate-200` in light, `border-slate-800` in dark).
  - Shadow: Soft multi-layered shadow (`0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)`).
- Typography:
  - IBM Plex Sans for UI headings and body copy.
  - IBM Plex Mono with `tabular-nums` for all numbers, MAC addresses, and temperatures.
- Color Accents:
  - Brand Primary: TailAdmin vibrant blue (`#3c50e0` / `oklch(0.55 0.22 265)`).
  - Success / In-Range: Emerald green (`#10b981` / `oklch(0.68 0.17 155)`).
  - Warning / Excursion: Amber (`#f59e0b` / `oklch(0.75 0.16 75)`).
  - Critical: Coral red (`#ef4444` / `oklch(0.62 0.22 25)`).
  - Offline / Neutral: Slate (`#64748b` / `oklch(0.55 0.03 250)`).

---

## 5. Verification & Test Plan

1. **Unit Testing**:
   - Verify `determineTelemetryState` and `formatRelativeAge` continue to pass without regression.
   - Add tests for new TailAdmin-styled components and filters.
2. **Type Checking & Build**:
   - `npm run typecheck` passes with 0 errors.
   - `npm run build` succeeds cleanly.
3. **Truthful Telemetry Audit**:
   - Disconnected nodes display `--.-°C` and offline pill badges.
   - No `0.0°C` or silent zero conversions.
   - Filter tabs accurately partition records.

# Cold-chain Monitoring Dashboard Design System

**Status:** Design strategy and screenshot audit, pending approval before implementation  
**Product type:** Operational monitoring interface  
**Primary principle:** Never make missing, stale, or unhealthy telemetry look safe.

## 1. Product and audience

### Brand-first or product-first?

**Product-first.** The interface supports time-sensitive operational decisions, not brand storytelling. The brand should be recognizable but quiet. Every visual choice must improve scanning, interpretation, or response time.

### Target audience

- Cold-chain operators who check storage and transport conditions during a shift.
- Pharmacy, healthcare, warehouse, and logistics staff responsible for vaccine or medicine handling.
- Supervisors and quality teams who investigate excursions, review history, and need a dependable audit trail.
- Technical administrators who provision ESP32 nodes, sensors, and gateways and diagnose connectivity issues.

Assume many users are not developers. The interface must explain device health in plain language and make the difference between a safe reading and no trustworthy reading unmistakable.

### Intended feeling

Calm, precise, dependable, and ready for action. The interface should feel like an instrument panel for real equipment: quiet during normal operation, direct and unmistakable when intervention is needed. Avoid alarm fatigue and avoid falsely reassuring green states.

### Visual direction

Use a restrained clinical-industrial visual language: cool, subtly teal-tinted neutrals; dark blue-charcoal typography; a single teal brand accent; and semantic warning colors reserved for actual system states. Use strong alignment, fine separators, compact labels, and a clear type hierarchy. Let the temperature trace, exception state, and live device status provide the visual interest. Do not add visual decoration without operational value.

## 2. Screenshot audit

This is a **screenshot-only audit**. The application source, current CSS variables, route definitions, form field names, API contracts, and metadata were not supplied, so those items must be verified against the codebase before implementation. Do not invent or rename routes, API fields, form names, or data contracts during the redesign.

### What is working and should be preserved

- The persistent left navigation makes the system's major areas easy to find.
- The current information architecture covers the right operational domains: overview, excursions, shipments, refrigerators, ESP32 nodes, sensors, alerts, analytics, and settings.
- The overview's broad order is useful: fleet summary, temperature trend and active attention items, then unit-level telemetry.
- The fleet table is more appropriate for comparing multiple units than a set of large individual cards.
- The mesh gateway connection indicator is useful when its state and freshness are driven by actual hardware telemetry.
- The current compact, light-first appearance is a reasonable starting point for a dense operational tool.

### Problems visible in the screenshot

1. **Telemetry states are contradictory.** The header says "Live telemetry", one node is offline, the unit is marked Offline, and the temperature is shown as `0.0°C`. The page also says there are no active alerts and that all units are within range. These statements cannot safely coexist unless the system can prove the displayed value is current and valid.
2. **Missing data looks like a real measurement.** A temperature of `0.0°C` and humidity of `0% RH` may be valid readings in some circumstances, but in this view they may also be defaults or disconnected-sensor values. Missing, stale, invalid, and actual zero values must have different representations.
3. **The empty chart implies a target range but shows no trustworthy reading.** A shaded band with axis labels and no explicit empty state gives the user little information about data freshness or whether the sensor is reporting.
4. **The KPI order does not emphasize operational risk.** Connectivity exceptions and temperature excursions should be visible before aggregate or secondary statistics.
5. **The alert panel takes significant space without helping the user diagnose device health.** An offline unit should be represented consistently in the exception summary even when it has not crossed a temperature threshold.
6. **Some small labels and secondary text look too faint for long shifts and quick scanning.** Secondary text needs readable contrast, not just visual subtlety.
7. **The open account menu obscures important dashboard content.** The menu should stay within the viewport and avoid covering key values where a placement adjustment or compact menu can prevent it.
8. **The overview is composed of many bordered cards.** Retain a clear panel boundary around complex modules, but use separators, section spacing, and typography for simpler groupings rather than boxing every statistic.

### Safety-critical rule

**No valid fresh reading means the state is unknown, not safe.** Never substitute `0`, a default value, or the last known value as if it were current. If a last-known value is useful, label it explicitly as last known and show its timestamp and age.

## 3. Redesign strategy

### Information hierarchy

1. **Critical excursions:** current out-of-range measurements and unacknowledged critical alerts.
2. **Connectivity and freshness:** offline nodes, stale sensors, gateway health, and the timestamp of the latest valid telemetry.
3. **Fleet state:** monitored units, units with fresh in-range readings, and units whose state cannot currently be verified.
4. **Investigation:** temperature history, alert details, device ownership, and recent updates.
5. **Administration:** sensor configuration, target ranges, node settings, and account actions.

Do not make an average temperature the lead KPI. An average can conceal a single dangerous unit. If retained, label its population clearly and calculate it only from eligible fresh readings.

### Dashboard composition

Use an asymmetric, operational layout rather than a repeated grid of same-sized cards.

- **Page header:** a compact eyebrow such as `OPERATIONS`, a confident page title such as `Cold-chain monitoring`, a short freshness summary, and a small group of direct actions. Keep the header around 64 px tall and never let primary navigation exceed 80 px in height.
- **Exception strip:** show the highest-priority current condition first. When there is no exception and telemetry is healthy, show a quiet, factual normal state. If telemetry health is unknown, do not show an all-clear message.
- **Overview metrics:** organize the primary counts in one aligned row with thin separators instead of four floating cards. Recommended order: `Out of range`, `Offline or stale`, `Verified in range`, `Monitored units`. Give the first metric the strongest visual weight only when a true exception exists.
- **Main analysis row:** temperature history should occupy roughly 7 of 12 desktop columns. The active exception list should occupy the remaining 5 columns. The chart is the main visual anchor; the alert list is the action anchor.
- **Fleet table:** use the full content width beneath the analysis row. This is the primary comparison surface and should remain dense, scannable, and sortable.
- **Connectivity footer or rail:** keep gateway and mesh status in the navigation footer or a dedicated compact system-status area. Include the latest heartbeat time, not only a green dot.

Avoid a large marketing-style hero. The strong hero for this product is the operations heading plus the current operational state, not a promotional block or slogan.

### Layout constraints

- Desktop sidebar: 224 to 240 px, stable width, with a clear selected route and text labels.
- Top header: approximately 64 px high. Keep the global action group aligned and prevent dropdowns from going off-screen.
- Desktop content gutters: 24 to 32 px; tablet: 20 to 24 px; mobile: 16 px.
- Use a 4 px spacing base, with preferred steps of 4, 8, 12, 16, 24, 32, and 40 px.
- Use a 12-column content grid on wide screens. Preserve the chart and alert asymmetry rather than forcing equal-width modules.
- Use 1 px borders and flat surfaces for structure. Shadows are reserved for overlays such as menus, not ordinary content panels.
- Keep action labels on one line where practical. Prefer explicit action text such as `View all units`, `Open alert`, and `Refresh telemetry` over ambiguous icon-only buttons.
- The account menu must anchor to its trigger, flip when near a viewport edge, and never extend beyond the visible viewport.

### Responsive layout

- At tablet widths, collapse the desktop navigation into a drawer and reduce gutters. Stack the chart and alert list if either becomes too narrow to read.
- On mobile, use a compact top bar with a menu button, page title, and one clearly prioritized action. The navigation drawer must include the same labels and active state as desktop.
- Show the four primary metrics in a two-column arrangement when space allows. Keep the exception summary first.
- Stack the chart and alerts vertically. Do not shrink a desktop table until its values are illegible. Convert each table row into a compact, accessible record layout with field labels and separators on small screens.
- Never rely on color alone for temperature, connectivity, or alert state. Include words or icons with accessible names.
- Keep keyboard focus visible and ensure menus, drawers, sorting, filters, and table actions work without a pointer.

## 4. Telemetry and alert behavior

These requirements are design constraints and should be implemented against the existing data model, not by inventing a replacement API.

### Required state distinctions

Every displayed measurement or monitored unit needs a clear display state:

- **Fresh and in range:** show the value, unit, configured target range, and last update time.
- **Fresh and out of range:** show the value and threshold violation, severity, and time the condition began or was detected.
- **Stale:** show `Stale` or `No recent reading`, plus the last valid reading and its age if available. Do not style it as healthy.
- **Offline:** show the connectivity state and last-seen timestamp. Do not present `0.0°C` or `0% RH` as live values unless those exact values came from a valid sensor message.
- **Sensor fault or invalid reading:** identify the reading as invalid and make the fault visible in the device or alert view.
- **Not yet reporting:** show an explicit empty state such as `Waiting for first reading`.
- **Loading:** preserve the page structure with compact skeletons or an in-place progress state. Avoid layout shifts.
- **Error:** explain that telemetry could not be loaded and provide a direct retry action. Never replace an error with healthy-looking zeroes.

### Alert semantics

- Separate temperature excursions from communications or hardware-health alerts.
- An offline sensor can create a communications alert even if no temperature threshold was crossed.
- `Acknowledged` means a person has seen the alert. It does not mean the condition is resolved.
- A resolved alert must retain its event history and timestamps according to the existing product requirements.
- Each alert should expose severity, affected unit, observed value when valid, configured limit, duration or detection time, last update, and the next useful action.
- Sort critical unresolved conditions before warnings and informational events. Within a severity, prioritize the oldest unresolved issue or the most operationally urgent one using a documented rule.
- Show `All monitored units have fresh readings within their configured limits` only when freshness and limit checks both pass for every unit in scope.
- If any unit's state is unknown, say so plainly, for example: `1 unit cannot be verified because telemetry is offline`.

### Temperature range integrity

Do not hard-code `2–8°C` as a universal rule for all medicines, vaccines, or shipments. Display the range configured for that product, storage unit, or transport profile. The default target band in a chart must come from that same source. If the correct range has not been configured, state that explicitly rather than imply compliance.

The interface should distinguish event time from received time where the backend supports both. Show the timezone consistently. Use `tabular-nums` for readings, timestamps, durations, and counts.

## 5. Color system: OKLCH token specification

Use semantic tokens, not scattered hex values. Neutral colors are lightly tinted toward a blue-teal hue so the product feels coherent without relying on decorative gradients. The values below are the proposed starting palette; the implementation must verify contrast after actual text, border, and state combinations are applied.

| Semantic token | Light mode | Dark mode | Use |
|---|---|---|---|
| `background` | `oklch(0.975 0.012 205)` | `oklch(0.19 0.025 235)` | Application canvas |
| `surface` | `oklch(0.995 0.004 205)` | `oklch(0.23 0.025 235)` | Main table and content surfaces |
| `surface-muted` | `oklch(0.95 0.015 215)` | `oklch(0.27 0.025 235)` | Secondary surface, table header, hover fill |
| `text` | `oklch(0.25 0.035 240)` | `oklch(0.93 0.012 205)` | Main copy, headings, values |
| `text-muted` | `oklch(0.45 0.025 235)` | `oklch(0.72 0.025 220)` | Supporting copy that remains readable |
| `border` | `oklch(0.86 0.018 220)` | `oklch(0.37 0.02 225)` | Dividers, field borders, table rules |
| `brand` | `oklch(0.38 0.08 185)` | `oklch(0.76 0.10 185)` | Brand marks, active nav, selected controls |
| `brand-soft` | `oklch(0.92 0.035 185)` | `oklch(0.29 0.05 185)` | Active navigation background, subtle highlights |
| `critical` | `oklch(0.43 0.17 25)` | `oklch(0.76 0.14 25)` | Critical alert foreground |
| `critical-soft` | `oklch(0.95 0.03 25)` | `oklch(0.31 0.08 25)` | Critical alert surface |
| `warning` | `oklch(0.43 0.12 75)` | `oklch(0.80 0.12 80)` | Warning foreground |
| `warning-soft` | `oklch(0.95 0.035 80)` | `oklch(0.31 0.07 80)` | Warning surface |
| `success` | `oklch(0.39 0.11 160)` | `oklch(0.76 0.11 160)` | Verified healthy state only |
| `success-soft` | `oklch(0.93 0.035 160)` | `oklch(0.29 0.06 160)` | Healthy state surface |
| `info` | `oklch(0.42 0.11 240)` | `oklch(0.76 0.10 240)` | Informational state |
| `info-soft` | `oklch(0.94 0.025 240)` | `oklch(0.29 0.05 240)` | Informational surface |
| `focus-ring` | `oklch(0.52 0.12 190)` | `oklch(0.78 0.10 190)` | Visible keyboard focus |

### Color rules

- Do not use pure black or pure white.
- Do not use gradients for application backgrounds or KPI panels.
- Use brand teal for identity and interaction, not to imply healthy telemetry.
- Reserve red, amber, and green for state semantics. A green indicator must mean verified healthy, not merely connected to the UI.
- Every state must have a text label or accessible name. Color is supplemental.
- Verify WCAG AA contrast in both themes: 4.5:1 for body text and 3:1 for large text and meaningful UI boundaries where the criterion applies. Recheck muted text, focus rings, disabled controls, chart labels, and status chips against their real backgrounds.
- In Tailwind, expose these through semantic names such as `bg-background`, `bg-surface`, `text-primary`, `text-muted`, `border-subtle`, `text-critical`, and `bg-critical-soft`. Components must consume semantic tokens rather than arbitrary color values.

## 6. Typography system

### Typeface direction

Use **IBM Plex Sans** for interface text and **IBM Plex Mono** for device identifiers, MAC addresses, timestamps, and telemetry values where fixed-width digits improve scanning. Include a robust system fallback and verify font loading behavior so the layout remains stable if the web font is unavailable. Do not use Inter, Roboto, Arial, Open Sans, or Montserrat as the primary styling choice.

### Type scale

| Role | Size / line height | Weight | Rules |
|---|---|---|---|
| Page title | 30 / 36 px | 650 or nearest available semibold | Tight tracking around `-0.025em`; one primary title per page |
| Section title | 16 / 22 px | 600 | Use sentence case; describe the data or task |
| KPI value | 28 to 32 / 34 px | 650 | Tabular figures; unit remains visually attached to value |
| Body | 14 / 21 px | 400 | Approximately 1.5 line height |
| Table cell | 13 to 14 / 19 px | 450 to 500 | Align numeric values consistently |
| Control label | 13 / 18 px | 550 | Keep concise and action-oriented |
| Eyebrow | 10 to 11 / 14 px | 650 | Uppercase with 0.08em letter spacing, used sparingly |
| Caption | 12 / 17 px | 400 to 500 | Must still meet required text contrast |

Set `font-variant-numeric: tabular-nums` for all metrics, sensor readings, counts, dates, durations, and table columns. Use monospace only when it aids alignment or makes a device identifier easier to distinguish; do not render all body copy in monospace.

Keep explanatory paragraphs to approximately 65 to 75 characters per line. Avoid long strings of uppercase text. Prefer short labels like `Last seen`, `Target range`, `Telemetry stale`, and `Offline` over abbreviations that require specialist knowledge.

## 7. Components and interaction rules

### Navigation

- Preserve the existing navigation destinations until the route audit confirms any changes.
- Keep text labels visible in the desktop sidebar; icons support scanning but must not replace the labels.
- Use one consistent active-route treatment: a restrained tinted background, high-contrast text, and a small clear indicator. Avoid a separate decorative icon pill.
- Keep the gateway state anchored at the bottom of the sidebar only if it remains visible and truthful on all relevant screen sizes.

### KPI group

- Use a shared baseline, common value size, and thin vertical separators.
- A metric has a plain-language label, a strong value, and a short qualifier or scope.
- The KPI must disclose its denominator or scope when that affects interpretation.
- Do not show reassuring zeroes for failed data requests or disconnected sensors.

### Temperature chart

- Show actual timestamps and readings, configured limits, and a legible legend when more than one unit or sensor is displayed.
- Use a restrained target band and a clear measured trace. Avoid decorative area fills that obscure missing or sparse data.
- Include tooltips or an accessible equivalent with exact timestamp, value, unit, sensor, and freshness status.
- If there is no valid series, replace the plot with a meaningful empty state. Do not render a blank plot that looks like a charting failure.
- Do not use color as the only way to distinguish out-of-range values. Combine it with markers, line treatment, labels, or direct annotations.

### Fleet table

- Keep the table as a single wide comparison surface with horizontal rules, a restrained header row, and consistent column alignment.
- Pin or repeat essential identity in narrow layouts when necessary. Do not create a separate floating card for every desktop row.
- Sort exceptions first when the table is in an operational default view. Make sort direction and active sorting accessible.
- Show `Last seen` as a human-readable relative age plus an exact timestamp on hover or in the row details, where practical.
- Do not label a last-known reading as current. If no valid value exists, show `No valid reading` or `Unavailable` instead of a numeric placeholder.

### Forms and actions

- Preserve current form field names, validation behavior, route targets, conversion links, and backend contracts unless a separate approved change explicitly requires updates.
- Use visible labels, helpful inline validation, and specific error messages. Do not rely on placeholder text as the only label.
- Keep destructive actions visually distinct and require confirmation only when the consequence warrants it.
- Every button must do what its label promises. Avoid duplicate actions that imply the same intent.
- Refresh must distinguish the refresh request from a confirmed telemetry update. Show the last successful update separately from the time of the most recent refresh action.

## 8. Motion and feedback

Use motion only to explain a change in state or help a user understand an interaction. The default UI should feel immediate and stable.

- Prefer transitions of 120 to 180 ms, with a hard ceiling below 300 ms for standard interface motion.
- Use a consistent easing curve such as `cubic-bezier(0.2, 0.8, 0.2, 1)` for restrained entrances and state changes.
- Animate `transform` and `opacity` where practical. Never animate `width`, `height`, `margin`, `top`, or `left` for routine UI feedback. Do not use `transition: all`.
- Do not animate keyboard shortcuts, filters, search, sorting, refresh, or other rapid actions.
- Use small hover and pressed-state changes. No bounce, elastic easing, decorative parallax, skeleton shimmer loops, or continuously pulsing status indicators.
- New critical alerts may use a brief one-time emphasis, but must not repeatedly flash or pulse. A persistent severity label and clear text must carry the meaning.
- Respect `prefers-reduced-motion` by removing non-essential transforms and transitions.
- Motion must never be the only signal that telemetry changed or that an alert arrived.

## 9. Accessibility and quality bar

- Use semantic landmarks: header, navigation, main, named sections, and a real table with header cells for desktop tabular data.
- Ensure visible keyboard focus, logical tab order, keyboard-operable menus, and an accessible mobile navigation drawer.
- Use labels for icon-only controls and maintain accessible names for chart controls and status icons.
- Meet WCAG AA contrast: body text at least 4.5:1; large text at least 3:1. Verify in light and dark modes and with actual status backgrounds.
- Do not use color alone for states, trends, or severity.
- Keep critical changes available to assistive technology without announcing every incoming telemetry sample. Announce meaningful alerts and user-triggered state changes at an appropriate urgency.
- Prevent layout shifts during loading, data refresh, and font loading.
- Provide explicit loading, empty, offline, stale, permission-denied, and request-error states.
- Use stable and unique React keys when implementation begins.

## 10. Pre-flight audit before coding

The following checklist must pass before implementation is considered ready. Items that depend on source code are intentionally marked for verification because only a screenshot was provided.

### Product and safety

- [ ] A disconnected device cannot produce an all-clear dashboard state.
- [ ] Missing and stale telemetry are never represented as numeric zeroes.
- [ ] Temperature thresholds come from configured product or unit settings.
- [ ] Alert status, node status, sensor status, and KPI counts use consistent definitions.
- [ ] Last reading, last received telemetry, and last successful refresh are not conflated.

### Design and layout

- [ ] No purple-blue gradient, marketing-style hero, repeated generic card grid, floating icon pills, or fake metrics.
- [ ] The chart and exception list use the intended asymmetric hierarchy.
- [ ] The fleet table remains the primary comparison surface.
- [ ] Top navigation is no taller than 80 px; action labels do not wrap unnecessarily.
- [ ] Account menus and drawers fit within the viewport and do not trap focus.
- [ ] Typography uses the defined hierarchy, with tabular numerals for readings and timestamps.
- [ ] No em dashes are introduced into UI copy or documentation.

### Code and route invariants, verify against repository

- [ ] Inventory current design tokens and map existing usages before replacement.
- [ ] Preserve route paths, deep links, query parameters, and back/forward navigation.
- [ ] Preserve form field names, validation rules, API payloads, and device message contracts.
- [ ] Preserve relevant SEO metadata and page titles for existing routes.
- [ ] Verify conversion and external links still point to the intended destinations.
- [ ] Replace repeated styling only after identifying shared components and genuine exceptions.
- [ ] No `transition: all` and no routine animation on width, height, margin, top, or left.
- [ ] React list keys are stable and unique.
- [ ] Semantic HTML and keyboard behavior are verified.
- [ ] Loading, empty, error, stale, offline, and permission states are present.
- [ ] Contrast is measured in both light and dark modes, including status text and focus indicators.

## 11. Implementation sequence after approval

1. **Design strategy:** agree on product-first direction, hierarchy, semantic states, and tokens.
2. **Layout constraints:** apply the responsive grid, spacing, sidebar, page header, asymmetric analysis row, and fleet table rules.
3. **Production implementation:** adapt existing React components and Tailwind tokens while preserving routes, API contracts, form names, and hardware integration.
4. **Motion polish:** add only restrained, purposeful transform and opacity transitions and reduced-motion handling.
5. **Quality audit:** validate telemetry truthfulness, empty and failure states, keyboard use, WCAG AA contrast, mobile behavior, stable React keys, and route/API invariants.

**Approval checkpoint:** approve or revise this design direction before production component code is written.

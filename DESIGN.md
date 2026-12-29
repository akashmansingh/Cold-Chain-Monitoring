# Cold chain analytics: design notes

Single analytics page for pharmaceutical cold-chain review. No sign-in or profile.

- **Principle:** missing, stale or unhealthy telemetry never looks safe. Gaps are hatched, never counted as in range, and never bridged on the chart.
- **Theme:** white by default, optional dark. Navy ink; colour is reserved for state (orange above range, blue below, muted green in range).
- **Type:** Schibsted Grotesk with tabular numerals.
- **Order:** fleet figures, range history per unit, temperature chart and excursions, unit table.
- **Metrics:** "In range" is the share of received readings. "Coverage" is the share of time blocks with any reading. MKT uses ΔH/R = 10 000 K.
- **Data:** `GET /api/analytics?range=24h|7d|30d`. Sample data appears only when the API is unreachable or on request, and is labelled.

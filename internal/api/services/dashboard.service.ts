import { pool } from '../../database/client.js';

export async function dashboardSummary() {
  if (!pool) return { summary: { totalRefrigerators: 0, healthy: 0, attention: 0, offline: 0 }, readings: [], alerts: [] };

  const query = `
    SELECT 
      u.id as unit_id, u.name as unit_name, 
      d.id as device_id, d.type as device_type, d.mac_address,
      p.target_min_c, p.target_max_c,
      t.temp_cK, t.humidity_rh, t.recorded_at,
      e.status as excursion_status, e.cause as excursion_cause, e.start_time as excursion_start
    FROM units u
    JOIN device_assignments da ON da.unit_id = u.id AND da.active = true
    JOIN devices d ON da.device_id = d.id
    LEFT JOIN shipments s ON da.shipment_id = s.id
    LEFT JOIN batches b ON s.batch_id = b.id
    LEFT JOIN products p ON b.product_id = p.id
    LEFT JOIN LATERAL (SELECT * FROM telemetry WHERE device_id = d.id ORDER BY recorded_at DESC LIMIT 1) t ON true
    LEFT JOIN LATERAL (SELECT * FROM excursions WHERE device_id = d.id AND status IN ('WARNING', 'LATCHED') ORDER BY start_time DESC LIMIT 1) e ON true
  `;

  const { rows } = await pool.query(query);

  const alerts: any[] = [];
  const readings = rows.map(row => {
    // Map to frontend expected shape
    const temperatureC = row.temp_ck ? Number(row.temp_ck) / 100 - 273.15 : 0;
    const recordedAt = row.recorded_at ? new Date(row.recorded_at).toISOString() : new Date().toISOString();
    
    // Status logic
    const offline = !row.recorded_at || Date.now() - new Date(row.recorded_at).getTime() > 10 * 60_000;
    
    let status = 'healthy';
    if (offline) status = 'offline';
    else if (row.excursion_status === 'LATCHED') status = 'critical';
    else if (row.excursion_status === 'WARNING') status = 'warning';

    // Build alerts list from active excursions
    if (row.excursion_status) {
      alerts.push({
        id: `exc-${row.device_id}-${row.excursion_start}`,
        refrigeratorId: row.unit_id,
        sensorId: row.device_id,
        severity: row.excursion_status === 'LATCHED' ? 'critical' : 'warning',
        message: `[${row.excursion_status}] ${row.excursion_cause} anomaly detected.`,
        createdAt: row.excursion_start,
        acknowledged: false
      });
    }

    return {
      refrigerator: {
        id: row.unit_id,
        name: row.unit_name,
        location: row.device_type === 'HUB' ? 'Transit' : 'Stationary',
        targetMinC: row.target_min_c ? Number(row.target_min_c) : 2,
        targetMaxC: row.target_max_c ? Number(row.target_max_c) : 8,
        status
      },
      node: {
        id: row.device_id,
        refrigeratorId: row.unit_id,
        name: row.device_type,
        macAddress: row.mac_address,
        status: offline ? 'offline' : 'online',
        lastSeenAt: recordedAt
      },
      sensor: {
        id: row.device_id,
        nodeId: row.device_id,
        name: 'Internal Probe',
        model: 'PT1000',
        status: offline ? 'offline' : 'online'
      },
      telemetry: {
        sensorId: row.device_id,
        temperatureC,
        humidityRh: row.humidity_rh ? Number(row.humidity_rh) / 100 : 0, // Assuming 5000 = 50.00%
        recordedAt
      }
    };
  });

  const summary = {
    totalRefrigerators: readings.length,
    healthy: readings.filter(r => r.refrigerator.status === 'healthy').length,
    attention: readings.filter(r => r.refrigerator.status === 'warning' || r.refrigerator.status === 'critical').length,
    offline: readings.filter(r => r.refrigerator.status === 'offline').length
  };

  return { summary, readings, alerts };
}

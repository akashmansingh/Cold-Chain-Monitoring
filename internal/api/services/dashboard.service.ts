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
    const rawTemp = row.temp_ck !== null && row.temp_ck !== undefined ? Number(row.temp_ck) : null;
    const temperatureC = rawTemp !== null ? Number((rawTemp / 100 - 273.15).toFixed(1)) : null;
    const recordedAt = row.recorded_at ? new Date(row.recorded_at).toISOString() : null;
    const humidityRh = row.humidity_rh !== null && row.humidity_rh !== undefined ? Number(row.humidity_rh) / 100 : null;

    // A node is considered offline if it has never recorded telemetry or the last heartbeat is > 10 minutes old
    const now = Date.now();
    const offline = !recordedAt || now - new Date(recordedAt).getTime() > 10 * 60_000;

    let status = 'healthy';
    if (offline) {
      status = 'offline';
    } else if (row.excursion_status === 'LATCHED') {
      status = 'critical';
    } else if (row.excursion_status === 'WARNING') {
      status = 'warning';
    } else if (temperatureC !== null) {
      const min = row.target_min_c ? Number(row.target_min_c) : 2;
      const max = row.target_max_c ? Number(row.target_max_c) : 8;
      if (temperatureC < min - 2 || temperatureC > max + 2) {
        status = 'critical';
      } else if (temperatureC < min || temperatureC > max) {
        status = 'warning';
      }
    }

    // Build alerts list from active excursions or offline devices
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
    } else if (offline) {
      alerts.push({
        id: `offline-${row.device_id}`,
        refrigeratorId: row.unit_id,
        sensorId: row.device_id,
        severity: 'warning',
        message: `Node ${row.device_id} is offline. No heartbeat received in over 10 minutes.`,
        createdAt: recordedAt || new Date().toISOString(),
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
        humidityRh,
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

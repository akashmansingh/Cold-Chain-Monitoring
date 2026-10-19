import { pool } from '../internal/database/client.js';
import { evaluateTelemetry } from '../internal/api/services/rules.service.js';
import crypto from 'node:crypto';

async function simulate() {
  if (!pool) return;
  console.log('Simulating hardware telemetry across fleet...');

  const now = Date.now();

  // 1. Simulate dev_1 (Truck 42 Hub): Healthy, fresh readings
  console.log('Streaming dev_1 (Truck 42 Hub - Measles Vaccine 2-8°C)...');
  let prevHash1 = crypto.createHash('sha256').update('genesis-dev1').digest('hex');
  for (let seq = 1; seq <= 5; seq++) {
    const tempC = 4.2 + (Math.random() * 0.4 - 0.2);
    const temp_cK = Math.round((tempC + 273.15) * 100);
    const recordedAt = new Date(now - (5 - seq) * 60_000).toISOString();

    const payload = {
      deviceId: 'dev_1',
      seq,
      temp_cK,
      tmin_cK: temp_cK - 30,
      tmax_cK: temp_cK + 30,
      humidityRh: 6200,
      vbat_mV: 3850,
      flags: 0,
      prevHash: prevHash1,
      recordedAt
    };

    await evaluateTelemetry(payload);
    await pool.query(
      `INSERT INTO telemetry (recorded_at, device_id, seq, temp_cK, tmin_cK, tmax_cK, humidity_rh, vbat_mV, flags, prev_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT DO NOTHING`,
      [recordedAt, payload.deviceId, payload.seq, payload.temp_cK, payload.tmin_cK, payload.tmax_cK, payload.humidityRh, payload.vbat_mV, payload.flags, payload.prevHash]
    );
    prevHash1 = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  }

  // 2. Simulate dev_2 (Nairobi Depot Room 1): Power loss excursion leading to temperature rise
  console.log('Streaming dev_2 (Nairobi Depot Room 1 - Power loss excursion)...');
  let prevHash2 = crypto.createHash('sha256').update('genesis-dev2').digest('hex');
  let depotTemp = 5.0;
  for (let seq = 1; seq <= 6; seq++) {
    let flags = 0;
    if (seq >= 3) {
      depotTemp += 1.3; // Temperature rise
      flags |= (1 << 1); // MAINS_LOST flag
    }
    const temp_cK = Math.round((depotTemp + 273.15) * 100);
    const recordedAt = new Date(now - (6 - seq) * 60_000).toISOString();

    const payload = {
      deviceId: 'dev_2',
      seq,
      temp_cK,
      tmin_cK: temp_cK - 20,
      tmax_cK: temp_cK + 20,
      humidityRh: 7100,
      vbat_mV: 3720,
      flags,
      prevHash: prevHash2,
      recordedAt
    };

    await evaluateTelemetry(payload);
    await pool.query(
      `INSERT INTO telemetry (recorded_at, device_id, seq, temp_cK, tmin_cK, tmax_cK, humidity_rh, vbat_mV, flags, prev_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT DO NOTHING`,
      [recordedAt, payload.deviceId, payload.seq, payload.temp_cK, payload.tmin_cK, payload.tmax_cK, payload.humidityRh, payload.vbat_mV, payload.flags, payload.prevHash]
    );
    prevHash2 = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  }

  // 3. Simulate dev_3 (Mombasa Clinic Fridge): Healthy Insulin storage (target 2-6°C)
  console.log('Streaming dev_3 (Mombasa Clinic Fridge - Insulin 2-6°C)...');
  let prevHash3 = crypto.createHash('sha256').update('genesis-dev3').digest('hex');
  for (let seq = 1; seq <= 4; seq++) {
    const tempC = 3.6 + (Math.random() * 0.3 - 0.15);
    const temp_cK = Math.round((tempC + 273.15) * 100);
    const recordedAt = new Date(now - (4 - seq) * 60_000).toISOString();

    const payload = {
      deviceId: 'dev_3',
      seq,
      temp_cK,
      tmin_cK: temp_cK - 25,
      tmax_cK: temp_cK + 25,
      humidityRh: 5900,
      vbat_mV: 3900,
      flags: 0,
      prevHash: prevHash3,
      recordedAt
    };

    await evaluateTelemetry(payload);
    await pool.query(
      `INSERT INTO telemetry (recorded_at, device_id, seq, temp_cK, tmin_cK, tmax_cK, humidity_rh, vbat_mV, flags, prev_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT DO NOTHING`,
      [recordedAt, payload.deviceId, payload.seq, payload.temp_cK, payload.tmin_cK, payload.tmax_cK, payload.humidityRh, payload.vbat_mV, payload.flags, payload.prevHash]
    );
    prevHash3 = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  }

  // dev_4 (Backup Transit Bag D) is left intentionally unstreamed / disconnected to verify truthful offline state.
  console.log('dev_4 left offline to test disconnected device truthfulness.');

  console.log('Simulation complete.');
  await pool.end();
}

simulate().catch(console.error);

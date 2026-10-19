import { pool } from './client.js';

export async function runSeed() {
  if (!pool) return;

  // Organizations & Sites
  await pool.query(`INSERT INTO organizations (id, name) VALUES ('org_1', 'Global Pharma Logistics') ON CONFLICT DO NOTHING`);
  await pool.query(`INSERT INTO sites (id, org_id, name, type) VALUES ('site_1', 'org_1', 'Nairobi Central Depot', 'WAREHOUSE') ON CONFLICT DO NOTHING`);
  await pool.query(`INSERT INTO sites (id, org_id, name, type) VALUES ('site_2', 'org_1', 'Mombasa Coastal Clinic', 'CLINIC') ON CONFLICT DO NOTHING`);

  // Products & Batches
  await pool.query(`
    INSERT INTO products (id, name, target_min_c, target_max_c, freeze_sensitive, stability_budget_mins) 
    VALUES ('prod_1', 'Measles Vaccine', 2.0, 8.0, true, 120) 
    ON CONFLICT DO NOTHING
  `);
  await pool.query(`
    INSERT INTO products (id, name, target_min_c, target_max_c, freeze_sensitive, stability_budget_mins) 
    VALUES ('prod_2', 'Insulin Regular', 2.0, 6.0, true, 60) 
    ON CONFLICT DO NOTHING
  `);

  await pool.query(`
    INSERT INTO batches (id, product_id, lot, expiry) 
    VALUES ('batch_1', 'prod_1', 'LOT-MV-2026', '2027-06-30') 
    ON CONFLICT DO NOTHING
  `);
  await pool.query(`
    INSERT INTO batches (id, product_id, lot, expiry) 
    VALUES ('batch_2', 'prod_2', 'LOT-INS-988', '2027-03-15') 
    ON CONFLICT DO NOTHING
  `);

  // Shipments
  await pool.query(`INSERT INTO shipments (id, batch_id, status) VALUES ('ship_1', 'batch_1', 'IN_TRANSIT') ON CONFLICT DO NOTHING`);
  await pool.query(`INSERT INTO shipments (id, batch_id, status) VALUES ('ship_2', 'batch_2', 'DELIVERED') ON CONFLICT DO NOTHING`);

  // Hardware Units (4 units)
  await pool.query(`INSERT INTO units (id, name, type) VALUES ('unit_1', 'Truck 42 Carrier', 'TRUCK') ON CONFLICT DO NOTHING`);
  await pool.query(`INSERT INTO units (id, name, type) VALUES ('unit_2', 'Nairobi Depot Room 1', 'DEPOT') ON CONFLICT DO NOTHING`);
  await pool.query(`INSERT INTO units (id, name, type) VALUES ('unit_3', 'Mombasa Clinic Fridge', 'FRIDGE') ON CONFLICT DO NOTHING`);
  await pool.query(`INSERT INTO units (id, name, type) VALUES ('unit_4', 'Backup Transit Bag D', 'TRUCK') ON CONFLICT DO NOTHING`);

  // Devices (4 devices)
  await pool.query(`INSERT INTO devices (id, type, mac_address) VALUES ('dev_1', 'HUB', '24:6F:28:AA:10:01') ON CONFLICT DO NOTHING`);
  await pool.query(`INSERT INTO devices (id, type, mac_address) VALUES ('dev_2', 'TAG', '24:6F:28:AA:10:02') ON CONFLICT DO NOTHING`);
  await pool.query(`INSERT INTO devices (id, type, mac_address) VALUES ('dev_3', 'TAG', '24:6F:28:AA:10:03') ON CONFLICT DO NOTHING`);
  await pool.query(`INSERT INTO devices (id, type, mac_address) VALUES ('dev_4', 'TAG', '24:6F:28:AA:10:04') ON CONFLICT DO NOTHING`);

  // Active Device Assignments
  await pool.query(`INSERT INTO device_assignments (id, device_id, unit_id, shipment_id, active) VALUES ('assign_1', 'dev_1', 'unit_1', 'ship_1', true) ON CONFLICT DO NOTHING`);
  await pool.query(`INSERT INTO device_assignments (id, device_id, unit_id, shipment_id, active) VALUES ('assign_2', 'dev_2', 'unit_2', 'ship_1', true) ON CONFLICT DO NOTHING`);
  await pool.query(`INSERT INTO device_assignments (id, device_id, unit_id, shipment_id, active) VALUES ('assign_3', 'dev_3', 'unit_3', 'ship_2', true) ON CONFLICT DO NOTHING`);
  await pool.query(`INSERT INTO device_assignments (id, device_id, unit_id, shipment_id, active) VALUES ('assign_4', 'dev_4', 'unit_4', NULL, true) ON CONFLICT DO NOTHING`);
}

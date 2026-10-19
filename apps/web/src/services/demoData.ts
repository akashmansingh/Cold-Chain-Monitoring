import type { DashboardData } from './telemetryApi';

export function getDemoDashboard(): DashboardData {
  const now = Date.now();
  const units = [
    {
      id: 'REF-001',
      name: 'Vaccine Store A',
      location: 'Ward 2 · North Wing',
      nodeId: 'NODE-A',
      nodeName: 'ESP32 Hub A',
      sensorId: 'SENS-A-01',
      sensorName: 'Internal PT1000',
      temperatureC: 4.2,
      humidityRh: 64,
      status: 'healthy' as const,
      lastSeenAt: new Date(now - 30_000).toISOString(),
      targetMinC: 2,
      targetMaxC: 8
    },
    {
      id: 'REF-002',
      name: 'Insulin Store B',
      location: 'Pharmacy · Ground Floor',
      nodeId: 'NODE-B',
      nodeName: 'ESP32 Node B',
      sensorId: 'SENS-B-01',
      sensorName: 'Internal PT1000',
      temperatureC: 9.4,
      humidityRh: 70,
      status: 'warning' as const,
      lastSeenAt: new Date(now - 45_000).toISOString(),
      targetMinC: 2,
      targetMaxC: 8
    },
    {
      id: 'REF-003',
      name: 'Blood Bank C',
      location: 'Lab · East Wing',
      nodeId: 'NODE-C',
      nodeName: 'ESP32 Node C',
      sensorId: 'SENS-C-01',
      sensorName: 'Internal PT1000',
      temperatureC: 3.8,
      humidityRh: 61,
      status: 'healthy' as const,
      lastSeenAt: new Date(now - 60_000).toISOString(),
      targetMinC: 2,
      targetMaxC: 6
    },
    {
      id: 'REF-004',
      name: 'Backup Unit D',
      location: 'Service Bay',
      nodeId: 'NODE-D',
      nodeName: 'ESP32 Node D',
      sensorId: 'SENS-D-01',
      sensorName: 'Internal PT1000',
      temperatureC: null, // Truthful: offline unit has no current valid reading
      humidityRh: null,
      status: 'offline' as const,
      lastSeenAt: new Date(now - 900_000).toISOString(),
      targetMinC: 2,
      targetMaxC: 8
    }
  ];

  const readings = units.map((u, index) => ({
    refrigerator: {
      id: u.id,
      name: u.name,
      location: u.location,
      targetMinC: u.targetMinC,
      targetMaxC: u.targetMaxC,
      status: u.status
    },
    node: {
      id: u.nodeId,
      refrigeratorId: u.id,
      name: u.nodeName,
      macAddress: `24:6F:28:AA:10:0${index + 1}`,
      status: (u.status === 'offline' ? 'offline' : 'online') as 'online' | 'offline',
      lastSeenAt: u.lastSeenAt
    },
    sensor: {
      id: u.sensorId,
      nodeId: u.nodeId,
      name: u.sensorName,
      model: 'PT1000' as const,
      status: (u.status === 'offline' ? 'offline' : 'online') as 'online' | 'offline'
    },
    telemetry: {
      sensorId: u.sensorId,
      temperatureC: u.temperatureC,
      humidityRh: u.humidityRh,
      recordedAt: u.status === 'offline' ? null : u.lastSeenAt
    }
  }));

  const alerts = [
    {
      id: 'ALT-001',
      refrigeratorId: 'REF-002',
      sensorId: 'SENS-B-01',
      severity: 'warning' as const,
      message: 'Temperature 9.4°C is above configured range (2–8°C).',
      createdAt: new Date(now - 65_000).toISOString(),
      acknowledged: false
    },
    {
      id: 'ALT-002',
      refrigeratorId: 'REF-004',
      sensorId: 'NODE-D',
      severity: 'warning' as const,
      message: 'Node NODE-D is offline. No heartbeat received in over 15 minutes.',
      createdAt: new Date(now - 900_000).toISOString(),
      acknowledged: false
    }
  ];

  return {
    summary: {
      totalRefrigerators: 4,
      healthy: 2,
      attention: 1,
      offline: 1
    },
    readings,
    alerts
  };
}

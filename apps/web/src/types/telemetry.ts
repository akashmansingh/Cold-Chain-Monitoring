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

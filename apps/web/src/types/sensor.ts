export type SensorModel = 'DHT22' | 'PT1000' | 'SHT45' | string;

export interface Sensor {
  id: string;
  nodeId: string;
  name: string;
  model: SensorModel;
  status: 'online' | 'offline';
}

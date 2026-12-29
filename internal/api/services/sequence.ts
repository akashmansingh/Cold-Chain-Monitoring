import type { TelemetryPayload } from '../validators/telemetry.schema.js';

const REBOOT = 1 << 4;

/** True when a reading is a resend or an old packet, not a new one from a restarted device. */
export function isStaleReading(
  reading: Pick<TelemetryPayload, 'seq' | 'flags' | 'recordedAt'>,
  last: { seq: number; recorded_at: Date | string } | null
) {
  if (!last || reading.seq > last.seq) return false;
  // A newer device timestamp proves the counter restarted
  if (reading.recordedAt) return Date.parse(reading.recordedAt) <= new Date(last.recorded_at).getTime();
  // Without a timestamp, rely on the reboot flag
  return !(reading.flags & REBOOT) || reading.seq === last.seq;
}

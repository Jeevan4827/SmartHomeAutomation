export type ClotheslineStatus = 'RETRACTED' | 'EXTENDED';

export type ConnectionStatus = 'CONNECTED' | 'DISCONNECTED' | 'RECONNECTING';

export type OperatingMode = 'SIMULATION' | 'HARDWARE';

export interface SensorPayload {
  rainValue: number;
  rainDetected: boolean;
  servoAngle: number;
  clotheslineStatus: ClotheslineStatus;
  irDetected: boolean;
  lightStatus: boolean;
}

export interface SensorHistoryPoint {
  time: string;
  timestamp: number;
  rainValue: number;
  rainDetected: boolean;
}

export interface HardwareConfig {
  irPin: number;
  ledPin: number;
  rainPin: number;
  servoPin: number;
  rainThreshold: number;
  dryThreshold: number;
}

export const HARDWARE_CONFIG: HardwareConfig = {
  irPin: 27,
  ledPin: 26,
  rainPin: 34,
  servoPin: 13,
  rainThreshold: 3300,
  dryThreshold: 3500,
};

export const DEFAULT_SENSOR_STATE: SensorPayload = {
  rainValue: 3850,
  rainDetected: false,
  servoAngle: 90,
  clotheslineStatus: 'EXTENDED',
  irDetected: false,
  lightStatus: false,
};

export function isValidSensorPayload(data: unknown): data is SensorPayload {
  if (typeof data !== 'object' || data === null) return false;
  const obj = data as Record<string, unknown>;
  return (
    typeof obj.rainValue === 'number' &&
    !Number.isNaN(obj.rainValue) &&
    typeof obj.rainDetected === 'boolean' &&
    typeof obj.servoAngle === 'number' &&
    !Number.isNaN(obj.servoAngle) &&
    (obj.clotheslineStatus === 'RETRACTED' || obj.clotheslineStatus === 'EXTENDED') &&
    typeof obj.irDetected === 'boolean' &&
    typeof obj.lightStatus === 'boolean'
  );
}


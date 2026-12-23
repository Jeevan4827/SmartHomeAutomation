import { HARDWARE_CONFIG, type SensorPayload } from '../types/sensorData';

export function buildSimulatedPayloadFromRainValue(
  rainValue: number,
  current: SensorPayload
): SensorPayload {
  let rainDetected = current.rainDetected;
  if (rainValue < HARDWARE_CONFIG.rainThreshold) {
    rainDetected = true;
  } else if (rainValue > HARDWARE_CONFIG.dryThreshold) {
    rainDetected = false;
  }

  return {
    ...current,
    rainValue,
    rainDetected,
    servoAngle: rainDetected ? 0 : 90,
    clotheslineStatus: rainDetected ? 'RETRACTED' : 'EXTENDED',
  };
}

export function simulateRainDetected(current: SensorPayload): SensorPayload {
  return {
    ...current,
    rainValue: 2450,
    rainDetected: true,
    servoAngle: 0,
    clotheslineStatus: 'RETRACTED',
  };
}

export function simulateDryWeather(current: SensorPayload): SensorPayload {
  return {
    ...current,
    rainValue: 3880,
    rainDetected: false,
    servoAngle: 90,
    clotheslineStatus: 'EXTENDED',
  };
}

export function simulateIrDetected(current: SensorPayload): SensorPayload {
  return {
    ...current,
    irDetected: true,
    lightStatus: true,
  };
}

export function simulateIrClear(current: SensorPayload): SensorPayload {
  return {
    ...current,
    irDetected: false,
    lightStatus: false,
  };
}

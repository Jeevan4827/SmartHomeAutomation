import { useCallback, useEffect, useRef, useState } from 'react';
import { ESP32WebSocketService } from '../services/websocket';
import {
  type ConnectionStatus,
  DEFAULT_SENSOR_STATE,
  type OperatingMode,
  type SensorHistoryPoint,
  type SensorPayload,
} from '../types/sensorData';

const MAX_HISTORY_POINTS = 40;

function formatTimeLabel(date: Date): string {
  return date.toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function useSmartHomeSocket(initialIp = '192.168.4.1', initialPort = '81') {
  const [ip, setIp] = useState(initialIp);
  const [port, setPort] = useState(initialPort);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('DISCONNECTED');
  const [operatingMode, setOperatingMode] = useState<OperatingMode>('SIMULATION');
  const [sensorData, setSensorData] = useState<SensorPayload>(DEFAULT_SENSOR_STATE);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [history, setHistory] = useState<SensorHistoryPoint[]>(() => {
    const now = new Date();
    return [
      {
        time: formatTimeLabel(now),
        timestamp: now.getTime(),
        rainValue: DEFAULT_SENSOR_STATE.rainValue,
        rainDetected: DEFAULT_SENSOR_STATE.rainDetected,
      },
    ];
  });

  const serviceRef = useRef<ESP32WebSocketService | null>(null);
  const modeRef = useRef<OperatingMode>(operatingMode);
  modeRef.current = operatingMode;

  const pushSensorUpdate = useCallback((payload: SensorPayload) => {
    const now = new Date();
    setSensorData(payload);
    setLastUpdated(now);
    setHistory((prev) => {
      const next = [
        ...prev,
        {
          time: formatTimeLabel(now),
          timestamp: now.getTime(),
          rainValue: payload.rainValue,
          rainDetected: payload.rainDetected,
        },
      ];
      return next.length > MAX_HISTORY_POINTS ? next.slice(next.length - MAX_HISTORY_POINTS) : next;
    });
  }, []);

  useEffect(() => {
    serviceRef.current = new ESP32WebSocketService({
      onMessage: (payload) => {
        if (modeRef.current === 'HARDWARE') {
          setLastError(null);
          pushSensorUpdate(payload);
        }
      },
      onStatusChange: (status) => {
        setConnectionStatus(status);
        if (status === 'CONNECTED') {
          setOperatingMode('HARDWARE');
          setLastError(null);
        }
      },
      onError: (err) => {
        setLastError(err);
      },
    });

    return () => {
      serviceRef.current?.disconnect();
    };
  }, [pushSensorUpdate]);

  const connectToEsp32 = useCallback(
    (targetIp?: string, targetPort?: string) => {
      const nextIp = targetIp ?? ip;
      const nextPort = targetPort ?? port;
      if (targetIp) setIp(targetIp);
      if (targetPort) setPort(targetPort);
      setLastError(null);
      setOperatingMode('HARDWARE');
      serviceRef.current?.connect(nextIp, nextPort);
    },
    [ip, port]
  );

  const disconnectFromEsp32 = useCallback(() => {
    serviceRef.current?.disconnect();
    setOperatingMode('SIMULATION');
  }, []);

  const switchToSimulation = useCallback(() => {
    serviceRef.current?.disconnect();
    setOperatingMode('SIMULATION');
    setLastError(null);
  }, []);

  const applySimulatedData = useCallback(
    (updater: (prev: SensorPayload) => SensorPayload) => {
      setSensorData((prev) => {
        const next = updater(prev);
        const now = new Date();
        setLastUpdated(now);
        setHistory((hist) => {
          const updated = [
            ...hist,
            {
              time: formatTimeLabel(now),
              timestamp: now.getTime(),
              rainValue: next.rainValue,
              rainDetected: next.rainDetected,
            },
          ];
          return updated.length > MAX_HISTORY_POINTS
            ? updated.slice(updated.length - MAX_HISTORY_POINTS)
            : updated;
        });
        return next;
      });
    },
    []
  );

  return {
    ip,
    port,
    setIp,
    setPort,
    connectionStatus,
    operatingMode,
    sensorData,
    lastUpdated,
    lastError,
    history,
    connectToEsp32,
    disconnectFromEsp32,
    switchToSimulation,
    applySimulatedData,
  };
}

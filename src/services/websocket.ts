import { type ConnectionStatus, type SensorPayload, isValidSensorPayload } from '../types/sensorData';

export interface WebSocketCallbacks {
  onMessage: (data: SensorPayload) => void;
  onStatusChange: (status: ConnectionStatus) => void;
  onError?: (error: string) => void;
}

export class ESP32WebSocketService {
  private ws: WebSocket | null = null;
  private url: string = '';
  private callbacks: WebSocketCallbacks;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private shouldReconnect = false;
  private reconnectAttempts = 0;
  private maxReconnectDelay = 10000;

  constructor(callbacks: WebSocketCallbacks) {
    this.callbacks = callbacks;
  }

  public connect(ip: string, port: string | number): void {
    this.disconnect();
    const cleanIp = ip.trim();
    const cleanPort = String(port).trim();
    this.url = `ws://${cleanIp}:${cleanPort}`;
    this.shouldReconnect = true;
    this.reconnectAttempts = 0;
    this.openSocket();
  }

  public disconnect(): void {
    this.shouldReconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onerror = null;
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
    this.callbacks.onStatusChange('DISCONNECTED');
  }

  private openSocket(): void {
    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        this.reconnectAttempts = 0;
        this.callbacks.onStatusChange('CONNECTED');
      };

      this.ws.onmessage = (event: MessageEvent) => {
        try {
          const parsed: unknown = JSON.parse(String(event.data));
          if (isValidSensorPayload(parsed)) {
            this.callbacks.onMessage(parsed);
          } else {
            this.callbacks.onError?.('Received invalid sensor payload structure from ESP32.');
          }
        } catch {
          this.callbacks.onError?.('Failed to parse JSON message from ESP32.');
        }
      };

      this.ws.onerror = () => {
        this.callbacks.onError?.(`WebSocket connection error (${this.url})`);
      };

      this.ws.onclose = () => {
        this.ws = null;
        if (this.shouldReconnect) {
          this.callbacks.onStatusChange('RECONNECTING');
          this.scheduleReconnect();
        } else {
          this.callbacks.onStatusChange('DISCONNECTED');
        }
      };
    } catch {
      this.callbacks.onError?.(`Invalid WebSocket URL: ${this.url}`);
      this.callbacks.onStatusChange('DISCONNECTED');
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    const delay = Math.min(1500 * Math.pow(1.5, this.reconnectAttempts), this.maxReconnectDelay);
    this.reconnectAttempts += 1;
    this.reconnectTimer = setTimeout(() => {
      if (this.shouldReconnect) {
        this.openSocket();
      }
    }, delay);
  }
}

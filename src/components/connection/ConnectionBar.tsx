import { useState } from 'react';
import { Wifi, WifiOff, RefreshCw, Settings2 } from 'lucide-react';
import type { ConnectionStatus, OperatingMode } from '../../types/sensorData';

interface ConnectionBarProps {
  ip: string;
  port: string;
  connectionStatus: ConnectionStatus;
  operatingMode: OperatingMode;
  lastUpdated: Date | null;
  lastError: string | null;
  onConnect: (ip: string, port: string) => void;
  onDisconnect: () => void;
  onSwitchToSimulation: () => void;
}

export function ConnectionBar({
  ip,
  port,
  connectionStatus,
  operatingMode: _operatingMode,
  lastUpdated,
  lastError,
  onConnect,
  onDisconnect,
  onSwitchToSimulation,
}: ConnectionBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftIp, setDraftIp] = useState(ip);
  const [draftPort, setDraftPort] = useState(port);

  const statusConfig = {
    CONNECTED: {
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/30',
      dot: 'bg-emerald-400',
      icon: Wifi,
      label: 'CONNECTED',
    },
    RECONNECTING: {
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/30',
      dot: 'bg-amber-400 animate-pulse',
      icon: RefreshCw,
      label: 'RECONNECTING',
    },
    DISCONNECTED: {
      color: 'text-rose-400',
      bg: 'bg-rose-500/10 border-rose-500/30',
      dot: 'bg-rose-400',
      icon: WifiOff,
      label: 'DISCONNECTED',
    },
  }[connectionStatus];

  const StatusIcon = statusConfig.icon;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConnect(draftIp, draftPort);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-2.5">
        {/* ESP32 Connection Status Pill */}
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border backdrop-blur-md ${statusConfig.bg} ${statusConfig.color}`}
        >
          <span className={`w-2 h-2 rounded-full ${statusConfig.dot}`} />
          <StatusIcon
            className={`w-3.5 h-3.5 ${connectionStatus === 'RECONNECTING' ? 'animate-spin' : ''}`}
          />
          <span>{statusConfig.label}</span>
          <span className="text-slate-400 hidden sm:inline">
            ({ip}:{port})
          </span>
        </div>

        {/* Last Received Timestamp */}
        <div className="hidden md:flex items-center px-3 py-1.5 rounded-full text-xs bg-slate-900/70 border border-slate-800 text-slate-400">
          Last update:{' '}
          <span className="ml-1.5 text-slate-200 font-mono">
            {lastUpdated ? lastUpdated.toLocaleTimeString() : '—'}
          </span>
        </div>

        {/* Settings Button */}
        <button
          onClick={() => {
            setDraftIp(ip);
            setDraftPort(port);
            setIsOpen(!isOpen);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/70 text-slate-200 transition-colors cursor-pointer"
        >
          <Settings2 className="w-3.5 h-3.5" />
          <span>ESP32 Config</span>
        </button>
      </div>

      {/* Connection Settings Popover */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 p-4 rounded-2xl bg-slate-900/95 border border-slate-700/70 shadow-2xl backdrop-blur-xl z-50">
          <h3 className="text-sm font-semibold text-slate-100 mb-3">
            ESP32 WebSocket Configuration
          </h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">ESP32 IP Address</label>
              <input
                type="text"
                value={draftIp}
                onChange={(e) => setDraftIp(e.target.value)}
                placeholder="192.168.1.100"
                className="w-full px-3 py-2 rounded-lg bg-slate-950/80 border border-slate-700 text-sm text-slate-100 font-mono focus:outline-none focus:border-sky-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">WebSocket Port</label>
              <input
                type="text"
                value={draftPort}
                onChange={(e) => setDraftPort(e.target.value)}
                placeholder="81"
                className="w-full px-3 py-2 rounded-lg bg-slate-950/80 border border-slate-700 text-sm text-slate-100 font-mono focus:outline-none focus:border-sky-500"
                required
              />
            </div>

            {lastError && (
              <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg p-2">
                {lastError}
              </p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 py-2 px-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
              >
                Connect Hardware
              </button>
              {connectionStatus !== 'DISCONNECTED' ? (
                <button
                  type="button"
                  onClick={() => {
                    onDisconnect();
                    setIsOpen(false);
                  }}
                  className="py-2 px-3 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs font-medium transition-colors cursor-pointer"
                >
                  Disconnect
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onSwitchToSimulation();
                    setIsOpen(false);
                  }}
                  className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
                >
                  Simulation
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

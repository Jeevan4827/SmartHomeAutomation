import { CloudRain, Sun, Radar, EyeOff, FlaskConical } from 'lucide-react';
import type { OperatingMode, SensorPayload } from '../../types/sensorData';
import {
  buildSimulatedPayloadFromRainValue,
  simulateDryWeather,
  simulateIrClear,
  simulateIrDetected,
  simulateRainDetected,
} from '../../simulation/sensorSimulator';

interface SimulationPanelProps {
  operatingMode: OperatingMode;
  sensorData: SensorPayload;
  onSimulate: (updater: (prev: SensorPayload) => SensorPayload) => void;
  onSwitchToSimulation: () => void;
}

export function SimulationPanel({
  operatingMode,
  sensorData,
  onSimulate,
  onSwitchToSimulation,
}: SimulationPanelProps) {
  const isSim = operatingMode === 'SIMULATION';

  return (
    <div className="p-4 rounded-2xl bg-slate-900/75 border border-violet-500/30 backdrop-blur-xl shadow-xl">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-violet-500/20 text-violet-300">
            <FlaskConical className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Developer Simulation Mode</h3>
            <p className="text-[11px] text-slate-400">
              Test 3D house &amp; telemetry without ESP32 hardware
            </p>
          </div>
        </div>
        {!isSim && (
          <button
            onClick={onSwitchToSimulation}
            className="px-2.5 py-1 rounded-lg bg-violet-500 hover:bg-violet-400 text-slate-950 text-xs font-semibold transition-colors cursor-pointer"
          >
            Enable Sim
          </button>
        )}
      </div>

      <div className={`space-y-3 ${!isSim ? 'opacity-50 pointer-events-none' : ''}`}>
        {/* Weather Simulation Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onSimulate(simulateRainDetected)}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
              sensorData.rainDetected
                ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            <span>Simulate Rain</span>
          </button>

          <button
            onClick={() => onSimulate(simulateDryWeather)}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
              !sensorData.rainDetected
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Simulate Dry</span>
          </button>
        </div>

        {/* IR Sensor Simulation Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onSimulate(simulateIrDetected)}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
              sensorData.irDetected
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
            }`}
          >
            <Radar className="w-3.5 h-3.5" />
            <span>IR Object Detected</span>
          </button>

          <button
            onClick={() => onSimulate(simulateIrClear)}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
              !sensorData.irDetected
                ? 'bg-slate-700/40 border-slate-600 text-slate-200'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
            }`}
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span>No Object</span>
          </button>
        </div>

        {/* Analog Rain Sensor Slider */}
        <div className="pt-1">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400">Rain Sensor Analog Value</span>
            <span className="font-mono font-semibold text-sky-300">{sensorData.rainValue}</span>
          </div>
          <input
            type="range"
            min={0}
            max={4095}
            step={10}
            value={sensorData.rainValue}
            onChange={(e) => {
              const val = Number(e.target.value);
              onSimulate((prev) => buildSimulatedPayloadFromRainValue(val, prev));
            }}
            className="w-full accent-sky-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-0.5">
            <span>0 (Heavy Rain)</span>
            <span>3300</span>
            <span>3500</span>
            <span>4095 (Dry)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

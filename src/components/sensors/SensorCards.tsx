import { Lightbulb, Radar, CloudRain, Sun, Shirt, Gauge } from 'lucide-react';
import { HARDWARE_CONFIG, type SensorPayload } from '../../types/sensorData';

interface SensorCardsProps {
  sensorData: SensorPayload;
}

export function SensorCards({ sensorData }: SensorCardsProps) {
  const { irDetected, lightStatus, rainValue, rainDetected, servoAngle, clotheslineStatus } =
    sensorData;

  return (
    <div className="grid grid-cols-1 gap-4">
      {/* Smart Lighting Card */}
      <div className="p-4 rounded-2xl bg-slate-900/65 border border-slate-800/80 backdrop-blur-xl shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-xl border ${
                lightStatus
                  ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                  : 'bg-slate-800/80 border-slate-700/60 text-slate-400'
              }`}
            >
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Smart Lighting</h3>
              <p className="text-xs text-slate-400">
                IR GPIO {HARDWARE_CONFIG.irPin} → LED GPIO {HARDWARE_CONFIG.ledPin}
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
              lightStatus
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            {lightStatus ? 'LED ON' : 'LED OFF'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/60">
            <div className="flex items-center gap-1.5 text-slate-400 mb-1">
              <Radar className="w-3.5 h-3.5" />
              <span>IR Sensor</span>
            </div>
            <div className={`font-semibold ${irDetected ? 'text-amber-300' : 'text-slate-300'}`}>
              {irDetected ? 'Object Detected' : 'No Object'}
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/60">
            <div className="text-slate-400 mb-1">Logic State</div>
            <div className="font-mono text-slate-200">
              {irDetected ? 'LOW (Active)' : 'HIGH (Idle)'}
            </div>
          </div>
        </div>
      </div>

      {/* Automatic Clothesline Card */}
      <div className="p-4 rounded-2xl bg-slate-900/65 border border-slate-800/80 backdrop-blur-xl shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-xl border ${
                rainDetected
                  ? 'bg-sky-500/15 border-sky-500/30 text-sky-400'
                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
              }`}
            >
              {rainDetected ? <CloudRain className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Automatic Clothesline</h3>
              <p className="text-xs text-slate-400">
                Rain GPIO {HARDWARE_CONFIG.rainPin} → Servo GPIO {HARDWARE_CONFIG.servoPin}
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
              clotheslineStatus === 'RETRACTED'
                ? 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
            }`}
          >
            {clotheslineStatus}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/60">
            <div className="text-slate-400 mb-1">Rain Analog</div>
            <div className="font-mono font-semibold text-slate-100">{rainValue}</div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/60">
            <div className="flex items-center gap-1 text-slate-400 mb-1">
              <Gauge className="w-3.5 h-3.5" />
              <span>Servo</span>
            </div>
            <div className="font-mono font-semibold text-slate-100">{servoAngle}°</div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/60">
            <div className="flex items-center gap-1 text-slate-400 mb-1">
              <Shirt className="w-3.5 h-3.5" />
              <span>Weather</span>
            </div>
            <div className={`font-semibold ${rainDetected ? 'text-sky-300' : 'text-emerald-300'}`}>
              {rainDetected ? 'Rain' : 'Dry'}
            </div>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span>Rain &lt; {HARDWARE_CONFIG.rainThreshold}</span>
          <span>Dry &gt; {HARDWARE_CONFIG.dryThreshold}</span>
        </div>
      </div>
    </div>
  );
}

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';
import { HARDWARE_CONFIG, type SensorHistoryPoint } from '../../types/sensorData';

interface RainSensorChartProps {
  history: SensorHistoryPoint[];
}

export function RainSensorChart({ history }: RainSensorChartProps) {
  return (
    <div className="p-4 rounded-2xl bg-slate-900/65 border border-slate-800/80 backdrop-blur-xl shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">Rain Sensor Telemetry</h3>
          <p className="text-xs text-slate-400">Live analog readings (GPIO {HARDWARE_CONFIG.rainPin})</p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2 h-0.5 bg-sky-400 inline-block" /> Rain (&lt;{HARDWARE_CONFIG.rainThreshold})
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-0.5 bg-emerald-400 inline-block" /> Dry (&gt;{HARDWARE_CONFIG.dryThreshold})
          </span>
        </div>
      </div>

      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="rainGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fill: '#64748b', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              domain={[0, 4095]}
              tick={{ fill: '#64748b', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.92)',
                borderColor: 'rgba(51, 65, 85, 0.8)',
                borderRadius: '0.75rem',
                fontSize: '12px',
                color: '#f1f5f9',
              }}
            />
            <ReferenceLine
              y={HARDWARE_CONFIG.rainThreshold}
              stroke="#38bdf8"
              strokeDasharray="4 4"
              strokeOpacity={0.7}
            />
            <ReferenceLine
              y={HARDWARE_CONFIG.dryThreshold}
              stroke="#34d399"
              strokeDasharray="4 4"
              strokeOpacity={0.7}
            />
            <Area
              type="monotone"
              dataKey="rainValue"
              stroke="#38bdf8"
              strokeWidth={2}
              fill="url(#rainGradient)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

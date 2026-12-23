import { useState } from 'react';
import { Home, RotateCcw, FlaskConical, Eye } from 'lucide-react';
import { useSmartHomeSocket } from '../hooks/useWebSocket';
import { SmartHomeScene } from '../components/house3d/SmartHomeScene';
import { ConnectionBar } from '../components/connection/ConnectionBar';
import { SensorCards } from '../components/sensors/SensorCards';
import { RainSensorChart } from '../components/charts/RainSensorChart';
import { SimulationPanel } from '../components/dashboard/SimulationPanel';

export function Dashboard() {
  const {
    ip,
    port,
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
  } = useSmartHomeSocket('192.168.4.1', '81');

  const [resetTrigger, setResetTrigger] = useState(0);
  const [showDevPanel, setShowDevPanel] = useState(false);

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070b14]/85 backdrop-blur-xl px-4 sm:px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500/20 to-sky-500/20 border border-slate-700/60">
              <Home className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-slate-100">
                Smart Home Automation
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <ConnectionBar
              ip={ip}
              port={port}
              connectionStatus={connectionStatus}
              operatingMode={operatingMode}
              lastUpdated={lastUpdated}
              lastError={lastError}
              onConnect={connectToEsp32}
              onDisconnect={disconnectFromEsp32}
              onSwitchToSimulation={switchToSimulation}
            />

            <button
              onClick={() => setShowDevPanel((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                showDevPanel
                  ? 'bg-violet-500/20 border-violet-500/40 text-violet-200'
                  : 'bg-slate-800/80 border-slate-700/70 text-slate-300 hover:bg-slate-700/80'
              }`}
              title="Toggle Developer Simulation Controls"
            >
              {showDevPanel ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Visitor View</span>
                </>
              ) : (
                <>
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Dev Simulator</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content: 3D House Centerpiece + Telemetry Sidebar */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 3D House Visualization (Centerpiece) */}
        <section className="lg:col-span-8 relative rounded-3xl overflow-hidden border border-slate-800/80 bg-slate-950/60 shadow-2xl min-h-[420px] lg:min-h-[680px]">
          <SmartHomeScene sensorData={sensorData} resetTrigger={resetTrigger} />

          {/* Top-left 3D Status Overlay */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
            <div className="px-3 py-1.5 rounded-full bg-slate-900/75 border border-slate-700/60 backdrop-blur-md text-xs font-medium flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  sensorData.lightStatus
                    ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24]'
                    : 'bg-slate-500'
                }`}
              />
              <span className="text-slate-200">
                Living Room: {sensorData.lightStatus ? 'Illuminated' : 'Dark'}
              </span>
            </div>

            <div className="px-3 py-1.5 rounded-full bg-slate-900/75 border border-slate-700/60 backdrop-blur-md text-xs font-medium flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  sensorData.rainDetected ? 'bg-sky-400 animate-pulse' : 'bg-emerald-400'
                }`}
              />
              <span className="text-slate-200">
                Clothesline: {sensorData.clotheslineStatus}
              </span>
            </div>
          </div>

          {/* Top-right Camera Reset Button */}
          <button
            onClick={() => setResetTrigger((n) => n + 1)}
            className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700/70 backdrop-blur-md text-xs font-medium text-slate-200 transition-colors cursor-pointer shadow-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Camera</span>
          </button>

          {/* Bottom-left Interaction Hint */}
          <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-full bg-slate-900/65 border border-slate-800/70 backdrop-blur-md text-[11px] text-slate-400 pointer-events-none">
            Drag to rotate • Scroll to zoom • Right-drag to pan
          </div>
        </section>

        {/* Right Telemetry & Controls Column */}
        <aside className="lg:col-span-4 flex flex-col gap-4">
          <SensorCards sensorData={sensorData} />
          <RainSensorChart history={history} />
          {showDevPanel && (
            <SimulationPanel
              operatingMode={operatingMode}
              sensorData={sensorData}
              onSimulate={applySimulatedData}
              onSwitchToSimulation={switchToSimulation}
            />
          )}
        </aside>
      </main>
    </div>
  );
}


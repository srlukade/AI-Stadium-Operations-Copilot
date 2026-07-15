import React, { useState, useEffect } from 'react';
import { Settings, ShieldAlert, Cpu, Heart, CheckCircle2, User } from 'lucide-react';
import StadiumMap from './components/StadiumMap';
import OperationsDashboard from './components/OperationsDashboard';
import VisitorAssistant from './components/VisitorAssistant';
import SimulationControls from './components/SimulationControls';
import SettingsModal from './components/SettingsModal';
import { findShortestPath } from './data/stadiumData';

export default function App() {
  // Global simulation state
  const [simulatorState, setSimulatorState] = useState({
    eventPhase: 'Arrival',
    gates: {
      'GateA': { waitTime: 22, staffCount: 2, status: 'Normal' },
      'GateB': { waitTime: 15, staffCount: 3, status: 'Normal' },
      'GateC': { waitTime: 5, staffCount: 3, status: 'Clear' },
      'GateD': { waitTime: 8, staffCount: 2, status: 'Clear' }
    },
    parking: {
      'P1': { capacity: 500, occupied: 460 }, // 92%
      'P2': { capacity: 800, occupied: 320 }, // 40%
      'P3': { capacity: 600, occupied: 150 }, // 25%
      'P4': { capacity: 400, occupied: 60 }  // 15%
    },
    incidents: [
      { id: 'inc-1', type: 'Medical', location: 'Block D', description: 'Spectator heat exhaustion, steward checking.', status: 'Active' },
      { id: 'inc-2', type: 'Maintenance', location: 'R2 Restroom', description: 'Leaking pipe reported, plumber notified.', status: 'Active' }
    ],
    foodCourts: {
      'FC1': { waitTime: 12 },
      'FC2': { waitTime: 18 },
      'FC3': { waitTime: 3 }
    }
  });

  // UI state
  const [activeTab, setActiveTab] = useState('visitor'); // 'visitor' or 'operations'
  const [apiKey, setApiKey] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Routing states
  const [startNode, setStartNode] = useState(null);
  const [endNode, setEndNode] = useState(null);
  const [routingPath, setRoutingPath] = useState(null);
  const [routingDistance, setRoutingDistance] = useState(null);

  // Load API Key from localStorage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setApiKey(savedKey);
    }
  }, []);

  const handleSaveApiKey = (key) => {
    setApiKey(key);
    if (key) {
      localStorage.setItem('gemini_api_key', key);
    } else {
      localStorage.removeItem('gemini_api_key');
    }
  };

  // Route calculation dispatch
  const handleCalculateRoute = () => {
    if (startNode && endNode) {
      const result = findShortestPath(startNode, endNode);
      if (result) {
        setRoutingPath(result.path);
        setRoutingDistance(result.distance);
      } else {
        alert('Could not find a valid path between selected waypoints.');
      }
    }
  };

  const handleClearRouting = () => {
    setStartNode(null);
    setEndNode(null);
    setRoutingPath(null);
    setRoutingDistance(null);
  };

  return (
    <div className="app-container">
      {/* HEADER SECTION */}
      <header className="app-header glass-card">
        <div className="flex items-center gap-3">
          <div className="logo-glow flex items-center justify-center p-2 rounded bg-cyan-btn">
            <Cpu size={22} className="text-white animate-pulse" />
          </div>
          <div>
            <h1 className="header-title text-glow m-0">Aegis Stadium Copilot</h1>
            <p className="header-subtitle text-3xs text-muted">AI-Powered Command Centre & Navigation System</p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="tab-switcher bg-dark p-1 rounded flex gap-1 border-card">
          <button 
            className={`tab-btn flex items-center gap-1 text-2xs px-3 py-1-5 rounded transition-all ${
              activeTab === 'visitor' ? 'tab-btn-active bg-emerald-btn text-white' : 'text-muted hover:text-white'
            }`}
            onClick={() => setActiveTab('visitor')}
          >
            <User size={13} /> Visitor Portal
          </button>
          <button 
            className={`tab-btn flex items-center gap-1 text-2xs px-3 py-1-5 rounded transition-all ${
              activeTab === 'operations' ? 'tab-btn-active bg-cyan-btn text-white' : 'text-muted hover:text-white'
            }`}
            onClick={() => setActiveTab('operations')}
          >
            <ShieldAlert size={13} /> Operations Desk
          </button>
        </div>

        {/* Settings gear & API Status */}
        <div className="flex items-center gap-3">
          <div className="api-status flex items-center gap-1.5 text-3xs">
            <span className={`status-dot ${apiKey ? 'status-clear' : 'status-warning animate-pulse'}`}></span>
            <span className="text-muted">
              {apiKey ? 'API Gemini Active' : 'Local Fallback Mode'}
            </span>
          </div>
          <button 
            className="btn btn-secondary p-2 flex items-center justify-center rounded-full hover-glow"
            onClick={() => setIsSettingsOpen(true)}
            title="Configure Gemini API Key"
          >
            <Settings size={15} />
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER GRID */}
      <main className="main-grid">
        {/* COLUMN 1: SIMULATOR PANEL */}
        <aside className="main-col-left">
          <SimulationControls 
            simulatorState={simulatorState}
            setSimulatorState={setSimulatorState}
          />
        </aside>

        {/* COLUMN 2: COMMAND MAP */}
        <section className="main-col-center">
          <StadiumMap 
            simulatorState={simulatorState}
            routingPath={routingPath}
            startNode={startNode}
            endNode={endNode}
            onSelectStart={setStartNode}
            onSelectEnd={setEndNode}
            onClearRouting={handleClearRouting}
          />
          {/* Active Route Details */}
          {routingPath && (
            <div className="glass-card p-3 mt-3 text-2xs flex flex-col gap-1.5 border-cyan">
              <span className="font-bold text-white uppercase tracking-wider flex items-center gap-1 text-3xs">
                <CheckCircle2 size={12} className="text-cyan" /> Pathfinding Navigation Summary
              </span>
              <div className="text-muted">
                Estimated distance: <strong className="text-white">{routingDistance} meters</strong> | Walk time: <strong className="text-white">{Math.round(routingDistance / 80)} minutes</strong> (average pace).
              </div>
              <div className="flex items-center gap-1 overflow-x-auto py-1 text-3xs text-slate-300">
                {routingPath.map((nodeId, idx) => (
                  <React.Fragment key={`route-step-${nodeId}`}>
                    {idx > 0 && <span className="text-muted">&rarr;</span>}
                    <span className="badge bg-dark border-card px-1-5 py-0.5 rounded text-white">{nodeId}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* COLUMN 3: PORTAL DRAWER */}
        <section className="main-col-right scrollable-panel">
          {activeTab === 'visitor' ? (
            <VisitorAssistant 
              simulatorState={simulatorState}
              setSimulatorState={setSimulatorState}
              apiKey={apiKey}
              startNode={startNode}
              endNode={endNode}
              onSelectStart={setStartNode}
              onSelectEnd={setEndNode}
              onCalculateRoute={handleCalculateRoute}
              onClearRouting={handleClearRouting}
            />
          ) : (
            <OperationsDashboard 
              simulatorState={simulatorState}
              setSimulatorState={setSimulatorState}
              apiKey={apiKey}
            />
          )}
        </section>
      </main>

      {/* MODAL CONFIG OVERLAYS */}
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
      />
    </div>
  );
}

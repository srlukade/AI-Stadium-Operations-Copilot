import React, { useState } from 'react';
import { 
  BarChart3, 
  Users, 
  Car, 
  AlertTriangle, 
  PlusCircle, 
  CheckCircle2, 
  Clock, 
  Send,
  MessageSquare,
  Shield,
  Activity,
  UserCheck
} from 'lucide-react';
import { getCopilotResponse } from '../services/copilotService';

export default function OperationsDashboard({ 
  simulatorState, 
  setSimulatorState, 
  apiKey 
}) {
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'ai',
      text: '### Operations System Online\nI am monitoring live gate queues, parking occupancy, and incident logs. Ask me for recommendations or a summary report.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  // Stats calculation
  const totalGates = Object.keys(simulatorState.gates).length;
  const avgGateWait = Math.round(
    Object.values(simulatorState.gates).reduce((acc, curr) => acc + curr.waitTime, 0) / totalGates
  );
  
  const totalParkingCapacity = Object.values(simulatorState.parking).reduce((acc, curr) => acc + curr.capacity, 0);
  const totalParkingOccupied = Object.values(simulatorState.parking).reduce((acc, curr) => acc + curr.occupied, 0);
  const parkingOccupPct = Math.round((totalParkingOccupied / totalParkingCapacity) * 100);

  const activeIncidents = simulatorState.incidents.filter(inc => inc.status === 'Active');

  const handleResolveIncident = (id) => {
    setSimulatorState(prev => ({
      ...prev,
      incidents: prev.incidents.map(inc => 
        inc.id === id ? { ...inc, status: 'Resolved' } : inc
      )
    }));
  };

  const handleSendMessage = async (textToSend) => {
    const msg = textToSend || chatInput;
    if (!msg.trim()) return;

    const userMessage = {
      sender: 'user',
      text: msg,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory(prev => [...prev, userMessage]);
    if (!textToSend) setChatInput('');
    setIsLoading(true);

    try {
      const response = await getCopilotResponse(msg, 'operator', simulatorState, apiKey);
      const aiMessage = {
        sender: 'ai',
        text: response.text,
        isSimulated: response.isSimulated,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(prev => [...prev, aiMessage]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  // Quick Action triggers
  const handleDeployStaff = (gateName) => {
    setSimulatorState(prev => {
      const gate = prev.gates[gateName];
      if (!gate) return prev;
      
      const newStaff = gate.staffCount + 1;
      // Simulate drop in wait time due to extra staff
      const newWait = Math.max(2, Math.round(gate.waitTime * (gate.staffCount / newStaff)));
      const newStatus = newWait > 25 ? 'Congested' : newWait > 12 ? 'Normal' : 'Clear';

      return {
        ...prev,
        gates: {
          ...prev.gates,
          [gateName]: {
            ...gate,
            staffCount: newStaff,
            waitTime: newWait,
            status: newStatus
          }
        }
      };
    });

    // Add notification log
    setChatHistory(prev => [
      ...prev,
      {
        sender: 'ai',
        text: `🔧 **System Action**: Deployed 1 additional crew member to **${gateName}**. Staff count increased to **${simulatorState.gates[gateName].staffCount + 1}**. Queue processing capacity enhanced.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="operations-dashboard grid grid-cols-2 gap-4">
      {/* LEFT COLUMN: LIVE METRICS & ANALYTICS */}
      <div className="flex flex-col gap-4">
        {/* TELEMETRY CARDS PANEL */}
        <div className="grid grid-cols-3 gap-2">
          <div className="metric-card glass-card p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-muted mb-2">
              <span>Avg Gate Queue</span>
              <Clock size={14} className="text-cyan" />
            </div>
            <div>
              <span className="metric-value text-2xl font-bold">{avgGateWait}</span>
              <span className="metric-unit text-muted text-2xs ml-1">mins</span>
            </div>
            <div className="metric-trend text-2xs mt-1 text-cyan">
              All entries monitoring
            </div>
          </div>

          <div className="metric-card glass-card p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-muted mb-2">
              <span>Parking Occupancy</span>
              <Car size={14} className="text-emerald" />
            </div>
            <div>
              <span className="metric-value text-2xl font-bold">{parkingOccupPct}</span>
              <span className="metric-unit text-muted text-2xs ml-1">%</span>
            </div>
            <div className="metric-progress-bar mt-1">
              <div className="h-1 bg-dark rounded-full w-full">
                <div 
                  className="h-1 rounded-full" 
                  style={{ 
                    width: `${parkingOccupPct}%`, 
                    backgroundColor: parkingOccupPct > 90 ? 'var(--color-rose)' : parkingOccupPct > 70 ? 'var(--color-amber)' : 'var(--color-emerald)'
                  }}
                />
              </div>
            </div>
          </div>

          <div className="metric-card glass-card p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-muted mb-2">
              <span>Active Incidents</span>
              <AlertTriangle size={14} className="text-rose" />
            </div>
            <div>
              <span className={`metric-value text-2xl font-bold ${activeIncidents.length > 0 ? 'text-rose animate-pulse' : 'text-white'}`}>
                {activeIncidents.length}
              </span>
              <span className="metric-unit text-muted text-2xs ml-1">alerts</span>
            </div>
            <div className="metric-trend text-2xs mt-1 text-muted">
              {activeIncidents.length > 0 ? 'Urgent attention required' : 'Operations nominal'}
            </div>
          </div>
        </div>

        {/* GATE QUEUE telemetry bar charts */}
        <div className="glass-card p-4 flex-1">
          <h4 className="flex items-center gap-2 mb-4 text-xs font-bold text-glow">
            <BarChart3 size={14} className="text-cyan" />
            Live Entry Gate Queue Telemetry
          </h4>
          <div className="flex flex-col gap-3">
            {Object.entries(simulatorState.gates).map(([gateName, data]) => {
              const waitTime = data.waitTime;
              const isCongested = data.status === 'Congested';
              const maxScale = 45; // Max scale for telemetry width
              const barWidth = Math.min(100, (waitTime / maxScale) * 100);

              return (
                <div key={gateName} className="flex items-center gap-3">
                  <div className="w-14 text-xs font-bold text-white">{gateName}</div>
                  <div className="flex-1 bg-dark rounded-full h-4 overflow-hidden relative border-card">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ 
                        width: `${barWidth}%`,
                        background: `linear-gradient(90deg, rgba(6, 182, 212, 0.4) 0%, ${isCongested ? 'var(--color-rose)' : 'var(--color-cyan)'} 100%)`,
                        boxShadow: `0 0 8px ${isCongested ? 'rgba(239, 68, 68, 0.4)' : 'rgba(6, 182, 212, 0.4)'}`
                      }}
                    />
                    <span className="absolute left-2 top-0-5 text-2xs font-bold text-white">
                      {data.staffCount} staff
                    </span>
                  </div>
                  <div className="w-16 text-right text-xs font-bold">
                    <span className={isCongested ? 'text-rose' : 'text-white'}>{waitTime} mins</span>
                  </div>
                  <button 
                    className="btn btn-secondary py-1 px-2 text-3xs flex items-center gap-1"
                    onClick={() => handleDeployStaff(gateName)}
                    title="Deploy extra staff to reduce wait times"
                  >
                    <UserCheck size={10} /> +Staff
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* PARKING LOTS MONITOR */}
        <div className="glass-card p-4">
          <h4 className="flex items-center gap-2 mb-4 text-xs font-bold text-glow">
            <Car size={14} className="text-emerald" />
            Parking Zone Occupancy Indicators
          </h4>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(simulatorState.parking).map(([zoneName, data]) => {
              const pct = Math.round((data.occupied / data.capacity) * 100);
              const isFull = pct >= 90;

              return (
                <div key={zoneName} className="glass-card bg-dark p-2 border-card flex flex-col justify-between">
                  <div className="flex items-center justify-between text-2xs font-bold text-white mb-2">
                    <span>{zoneName}</span>
                    <span style={{ color: isFull ? 'var(--color-rose)' : 'var(--color-emerald)' }}>
                      {pct}% ({data.capacity - data.occupied} free)
                    </span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full w-full mb-1">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ 
                        width: `${pct}%`,
                        backgroundColor: isFull ? 'var(--color-rose)' : pct > 70 ? 'var(--color-amber)' : 'var(--color-emerald)'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: ACTIVE INCIDENTS & STAFF COPILOT CHAT */}
      <div className="flex flex-col gap-4">
        {/* INCIDENT DESK PANEL */}
        <div className="glass-card p-4 flex flex-col" style={{ minHeight: '180px' }}>
          <h4 className="flex items-center justify-between mb-3 text-xs font-bold text-glow">
            <span className="flex items-center gap-2">
              <Shield size={14} className="text-rose" />
              Active Incident Log Desk
            </span>
            <span className="badge badge-rose text-3xs font-bold">{activeIncidents.length} Alerting</span>
          </h4>

          <div className="incident-list flex-1 overflow-y-auto max-h-32 flex flex-col gap-2">
            {simulatorState.incidents.length === 0 ? (
              <div className="text-muted text-xs text-center py-6">
                No active incidents. Security perimeter is secure.
              </div>
            ) : (
              simulatorState.incidents.map(inc => (
                <div 
                  key={inc.id} 
                  className={`incident-item flex items-center justify-between p-2 rounded border text-xs ${
                    inc.status === 'Active' ? 'border-rose bg-rose-translucent' : 'border-card opacity-50 bg-dark'
                  }`}
                >
                  <div className="flex flex-col gap-1">
                    <span className="flex items-center gap-1 font-bold">
                      <span className={`status-dot ${inc.status === 'Active' ? 'status-incident animate-ping' : 'status-clear'}`}></span>
                      {inc.type} Incident in {inc.location}
                    </span>
                    <span className="text-2xs text-muted">"{inc.description}"</span>
                  </div>
                  {inc.status === 'Active' ? (
                    <button 
                      className="btn btn-green py-1 px-2 text-3xs flex items-center gap-1"
                      onClick={() => handleResolveIncident(inc.id)}
                    >
                      <CheckCircle2 size={10} /> Resolve
                    </button>
                  ) : (
                    <span className="badge badge-green text-3xs">Resolved</span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* OPERATIONS COPILOT CHAT PANEL */}
        <div className="glass-card p-4 flex-1 flex flex-col" style={{ minHeight: '320px' }}>
          <h4 className="flex items-center gap-2 mb-3 text-xs font-bold text-glow">
            <MessageSquare size={14} className="text-cyan" />
            AI Operations Command Copilot
          </h4>

          {/* Prompt Templates Shortcuts */}
          <div className="chat-shortcuts flex gap-1 mb-2">
            <button 
              className="badge badge-cyan text-3xs cursor-pointer hover-glow" 
              onClick={() => handleSendMessage("Give me the current stadium status summary")}
              disabled={isLoading}
            >
              📊 Status Summary
            </button>
            <button 
              className="badge badge-cyan text-3xs cursor-pointer hover-glow"
              onClick={() => handleSendMessage("Recommend staff deployment changes")}
              disabled={isLoading}
            >
              👥 Staff Allocation
            </button>
            <button 
              className="badge badge-cyan text-3xs cursor-pointer hover-glow"
              onClick={() => handleSendMessage("Summarize all active incidents")}
              disabled={isLoading}
            >
              🚨 Incident Report
            </button>
          </div>

          {/* Chat Messages Log */}
          <div className="chat-messages flex-1 overflow-y-auto pr-1 mb-3 flex flex-col gap-2 bg-dark rounded p-3 border-card max-h-56">
            {chatHistory.map((msg, index) => (
              <div 
                key={index} 
                className={`chat-bubble flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div className={`p-2 rounded max-w-xs text-xs ${
                  msg.sender === 'user' ? 'bg-cyan-btn text-white' : 'bg-card text-slate-200 border-card'
                }`}>
                  {/* Handle text with basic markdown formatting simply */}
                  <div className="whitespace-pre-line text-2xs leading-relaxed">
                    {msg.text.replace(/### (.*)/g, '$1').replace(/\*\*(.*?)\*\*/g, '$1')}
                  </div>
                  {msg.isSimulated && (
                    <div className="text-4xs text-cyan text-right mt-1 opacity-70">
                      Local AI Agent Fallback
                    </div>
                  )}
                </div>
                <span className="text-4xs text-muted mt-0.5 px-1">{msg.time}</span>
              </div>
            ))}
            {isLoading && (
              <div className="chat-bubble items-start">
                <div className="bg-card text-muted p-2 rounded text-xs border-card animate-pulse">
                  Analyzing operations telemetry...
                </div>
              </div>
            )}
          </div>

          {/* Chat Input Field */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex gap-2"
          >
            <input 
              type="text" 
              className="form-control flex-1 text-xs" 
              placeholder="Ask Operations Copilot for decisions..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={isLoading}
            />
            <button type="submit" className="btn btn-cyan px-3 flex items-center justify-center" disabled={isLoading}>
              <Send size={12} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { 
  Settings2, 
  Play, 
  Users, 
  Flame, 
  HeartPulse, 
  Utensils, 
  Car, 
  Sparkles,
  Zap
} from 'lucide-react';

export default function SimulationControls({ 
  simulatorState, 
  setSimulatorState 
}) {
  const [incType, setIncType] = useState('Medical');
  const [incLocation, setIncLocation] = useState('Block D');
  const [incDesc, setIncDesc] = useState('');

  // Handle slide/value change for gates
  const handleGateChange = (gateName, field, value) => {
    setSimulatorState(prev => {
      const gate = prev.gates[gateName];
      const updatedVal = parseInt(value, 10);
      let waitTime = field === 'waitTime' ? updatedVal : gate.waitTime;
      let staffCount = field === 'staffCount' ? updatedVal : gate.staffCount;
      
      // Auto status calculation based on wait time
      let status = 'Clear';
      if (waitTime > 25) status = 'Congested';
      else if (waitTime > 12) status = 'Normal';

      return {
        ...prev,
        gates: {
          ...prev.gates,
          [gateName]: {
            ...gate,
            waitTime,
            staffCount,
            status
          }
        }
      };
    });
  };

  // Handle parking slider change
  const handleParkingChange = (zoneName, value) => {
    setSimulatorState(prev => {
      const zone = prev.parking[zoneName];
      const newOccupied = Math.round(zone.capacity * (parseInt(value, 10) / 100));
      return {
        ...prev,
        parking: {
          ...prev.parking,
          [zoneName]: {
            ...zone,
            occupied: newOccupied
          }
        }
      };
    });
  };

  // Handle food wait change
  const handleFoodChange = (fcName, value) => {
    setSimulatorState(prev => ({
      ...prev,
      foodCourts: {
        ...prev.foodCourts,
        [fcName]: {
          ...prev.foodCourts[fcName],
          waitTime: parseInt(value, 10)
        }
      }
    }));
  };

  // Trigger Custom Incident
  const handleTriggerIncident = (e) => {
    e.preventDefault();
    const desc = incDesc.trim() || `${incType} assistance required at ${incLocation}`;
    const newIncident = {
      id: `inc-${Date.now()}`,
      type: incType,
      location: incLocation,
      description: desc,
      status: 'Active'
    };

    setSimulatorState(prev => ({
      ...prev,
      incidents: [newIncident, ...prev.incidents]
    }));

    setIncDesc('');
  };

  // Scenario Presets
  const applyPresetScenario = (scenario) => {
    switch (scenario) {
      case 'gate_bottleneck':
        setSimulatorState({
          eventPhase: 'Arrival',
          gates: {
            'GateA': { waitTime: 42, staffCount: 1, status: 'Congested' },
            'GateB': { waitTime: 14, staffCount: 3, status: 'Normal' },
            'GateC': { waitTime: 6, staffCount: 4, status: 'Clear' },
            'GateD': { waitTime: 8, staffCount: 3, status: 'Clear' }
          },
          parking: {
            'P1': { capacity: 500, occupied: 480 }, // high capacity close to gate A
            'P2': { capacity: 800, occupied: 320 },
            'P3': { capacity: 600, occupied: 150 },
            'P4': { capacity: 400, occupied: 90 }
          },
          incidents: [
            { id: 'inc-preset-1', type: 'Security', location: 'Gate A', description: 'Scanner failure causing severe entry queue delay.', status: 'Active' }
          ],
          foodCourts: {
            'FC1': { waitTime: 5 },
            'FC2': { waitTime: 6 },
            'FC3': { waitTime: 4 }
          }
        });
        break;

      case 'halftime_food_rush':
        setSimulatorState({
          eventPhase: 'In-Event',
          gates: {
            'GateA': { waitTime: 4, staffCount: 2, status: 'Clear' },
            'GateB': { waitTime: 5, staffCount: 2, status: 'Clear' },
            'GateC': { waitTime: 3, staffCount: 2, status: 'Clear' },
            'GateD': { waitTime: 4, staffCount: 2, status: 'Clear' }
          },
          parking: {
            'P1': { capacity: 500, occupied: 450 },
            'P2': { capacity: 800, occupied: 720 },
            'P3': { capacity: 600, occupied: 510 },
            'P4': { capacity: 400, occupied: 310 }
          },
          incidents: [
            { id: 'inc-preset-2', type: 'Maintenance', location: 'FC-2', description: 'Soda fountain leak near FC-2, floor slippery.', status: 'Active' }
          ],
          foodCourts: {
            'FC1': { waitTime: 28 },
            'FC2': { waitTime: 35 },
            'FC3': { waitTime: 4 } // FC-3 is clear, recommending this
          }
        });
        break;

      case 'medical_alert':
        setSimulatorState(prev => ({
          ...prev,
          incidents: [
            { id: 'inc-preset-3', type: 'Medical', location: 'Block D', description: 'Spectator complaining of chest pain and heat fatigue near row 12.', status: 'Active' },
            ...prev.incidents
          ]
        }));
        break;

      case 'departure_egress':
        setSimulatorState({
          eventPhase: 'Departure',
          gates: {
            'GateA': { waitTime: 8, staffCount: 4, status: 'Clear' },
            'GateB': { waitTime: 7, staffCount: 4, status: 'Clear' },
            'GateC': { waitTime: 9, staffCount: 4, status: 'Clear' },
            'GateD': { waitTime: 6, staffCount: 4, status: 'Clear' }
          },
          parking: {
            'P1': { capacity: 500, occupied: 210 },
            'P2': { capacity: 800, occupied: 150 },
            'P3': { capacity: 600, occupied: 110 },
            'P4': { capacity: 400, occupied: 80 }
          },
          incidents: [
            { id: 'inc-preset-4', type: 'Traffic', location: 'P1 Exit', description: 'Minor fender-bender blocking P1 exit lane.', status: 'Active' }
          ],
          foodCourts: {
            'FC1': { waitTime: 2 },
            'FC2': { waitTime: 3 },
            'FC3': { waitTime: 2 }
          }
        });
        break;

      default:
        break;
    }
  };

  return (
    <div className="simulation-controls-panel glass-card p-4 flex flex-col gap-4">
      <h3 className="text-glow flex items-center gap-2 mb-2">
        <Settings2 size={18} className="text-cyan animate-spin-slow" />
        Simulation Scenario Deck
      </h3>

      {/* QUICK SCENARIO TRIGGERS */}
      <div className="simulation-section">
        <h4 className="text-3xs text-muted font-bold tracking-wider mb-2 flex items-center gap-1">
          <Zap size={10} className="text-cyan" /> DEMO SCENARIO PRESETS
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <button 
            className="btn btn-secondary text-3xs py-1.5 flex items-center justify-center gap-1 hover-glow"
            onClick={() => applyPresetScenario('gate_bottleneck')}
          >
            🚧 Gate A Bottleneck
          </button>
          <button 
            className="btn btn-secondary text-3xs py-1.5 flex items-center justify-center gap-1 hover-glow"
            onClick={() => applyPresetScenario('halftime_food_rush')}
          >
            🍔 Halftime Food Rush
          </button>
          <button 
            className="btn btn-secondary text-3xs py-1.5 flex items-center justify-center gap-1 hover-glow"
            onClick={() => applyPresetScenario('medical_alert')}
          >
            🚨 Medical Alert
          </button>
          <button 
            className="btn btn-secondary text-3xs py-1.5 flex items-center justify-center gap-1 hover-glow"
            onClick={() => applyPresetScenario('departure_egress')}
          >
            🚗 Departure Egress
          </button>
        </div>
      </div>

      <hr className="divider" />

      {/* EVENT PHASE CONTROL */}
      <div className="simulation-section">
        <h4 className="text-3xs text-muted font-bold tracking-wider mb-2">EVENT PHASE</h4>
        <div className="flex gap-2">
          {['Arrival', 'In-Event', 'Departure'].map(phase => (
            <button
              key={phase}
              className={`btn flex-1 text-3xs py-1 ${simulatorState.eventPhase === phase ? 'btn-cyan' : 'btn-secondary'}`}
              onClick={() => setSimulatorState(prev => ({ ...prev, eventPhase: phase }))}
            >
              {phase}
            </button>
          ))}
        </div>
      </div>

      <hr className="divider" />

      {/* GATES CONTROLS */}
      <div className="simulation-section">
        <h4 className="text-3xs text-muted font-bold tracking-wider mb-2 flex items-center gap-1">
          <Users size={10} /> ENTRY GATES TELEMETRY
        </h4>
        <div className="flex flex-col gap-2 max-h-36 overflow-y-auto pr-1">
          {Object.entries(simulatorState.gates).map(([name, data]) => (
            <div key={name} className="simulation-slider-item bg-dark p-2 rounded border-card text-2xs">
              <div className="flex justify-between font-bold text-white mb-1">
                <span>{name} ({data.status})</span>
                <span>{data.waitTime}m | {data.staffCount} staff</span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-4xs text-muted w-10">Wait:</span>
                  <input 
                    type="range" 
                    min="1" 
                    max="50" 
                    value={data.waitTime} 
                    className="slider flex-1"
                    onChange={(e) => handleGateChange(name, 'waitTime', e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-4xs text-muted w-10">Staff:</span>
                  <input 
                    type="range" 
                    min="1" 
                    max="10" 
                    value={data.staffCount} 
                    className="slider flex-1"
                    onChange={(e) => handleGateChange(name, 'staffCount', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <hr className="divider" />

      {/* PARKING CAPACITIES */}
      <div className="simulation-section">
        <h4 className="text-3xs text-muted font-bold tracking-wider mb-2 flex items-center gap-1">
          <Car size={10} /> PARKING CAPACITY CONTROL
        </h4>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(simulatorState.parking).map(([name, data]) => {
            const pct = Math.round((data.occupied / data.capacity) * 100);
            return (
              <div key={name} className="bg-dark p-1.5 rounded border-card text-2xs">
                <div className="flex justify-between font-bold text-slate-300">
                  <span>{name}</span>
                  <span>{pct}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={pct} 
                  className="slider w-full mt-1"
                  onChange={(e) => handleParkingChange(name, e.target.value)}
                />
              </div>
            );
          })}
        </div>
      </div>

      <hr className="divider" />

      {/* FOOD COURT WAITING TIMES */}
      <div className="simulation-section">
        <h4 className="text-3xs text-muted font-bold tracking-wider mb-2 flex items-center gap-1">
          <Utensils size={10} /> FOOD COURT QUEUE LENGTHS
        </h4>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(simulatorState.foodCourts).map(([name, data]) => (
            <div key={name} className="bg-dark p-1.5 rounded border-card text-2xs text-center">
              <div className="font-bold text-slate-300 mb-0.5">{name}</div>
              <div className="text-white font-bold">{data.waitTime} min</div>
              <input 
                type="range" 
                min="1" 
                max="40" 
                value={data.waitTime} 
                className="slider w-full mt-1"
                onChange={(e) => handleFoodChange(name, e.target.value)}
              />
            </div>
          ))}
        </div>
      </div>

      <hr className="divider" />

      {/* CUSTOM INCIDENT LOG DISPATCH */}
      <div className="simulation-section">
        <h4 className="text-3xs text-muted font-bold tracking-wider mb-2 flex items-center gap-1">
          <Flame size={10} className="text-rose animate-pulse" /> DISPATCH A STADIUM INCIDENT
        </h4>
        <form onSubmit={handleTriggerIncident} className="flex flex-col gap-1.5">
          <div className="grid grid-cols-2 gap-1.5">
            <select 
              className="form-control text-3xs p-1"
              value={incType}
              onChange={(e) => setIncType(e.target.value)}
            >
              <option value="Medical">Medical Emergency</option>
              <option value="Security">Security Alert</option>
              <option value="Maintenance">Maintenance Issue</option>
              <option value="Crowd">Crowd Congestion</option>
            </select>

            <select 
              className="form-control text-3xs p-1"
              value={incLocation}
              onChange={(e) => setIncLocation(e.target.value)}
            >
              <option value="Block A">Block A</option>
              <option value="Block B">Block B</option>
              <option value="Block C">Block C</option>
              <option value="Block D">Block D</option>
              <option value="Block E">Block E</option>
              <option value="Block F">Block F</option>
              <option value="Gate A">Gate A</option>
              <option value="Gate B">Gate B</option>
              <option value="Gate C">Gate C</option>
              <option value="Gate D">Gate D</option>
              <option value="P1 Exit">P1 Exit</option>
            </select>
          </div>

          <div className="flex gap-1.5">
            <input 
              type="text" 
              className="form-control text-3xs flex-1 p-1"
              placeholder="Description (Optional)"
              value={incDesc}
              onChange={(e) => setIncDesc(e.target.value)}
            />
            <button type="submit" className="btn btn-rose text-3xs py-1 px-3">
              Trigger
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

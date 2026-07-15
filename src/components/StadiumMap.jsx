import React, { useState } from 'react';
import { STADIUM_NODES, STADIUM_EDGES } from '../data/stadiumData';
import { 
  MapPin, 
  Navigation, 
  Info, 
  DoorOpen, 
  SquarePlay, 
  Utensils, 
  Armchair, 
  Activity, 
  AlertTriangle,
  Flame,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

export default function StadiumMap({ 
  simulatorState, 
  routingPath, 
  startNode, 
  endNode, 
  onSelectStart, 
  onSelectEnd,
  onClearRouting 
}) {
  const [hoveredNode, setHoveredNode] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);

  // Dynamic status styling helper for gates
  const getGateColor = (gateName) => {
    const status = simulatorState.gates[gateName]?.status;
    if (status === 'Congested') return 'var(--color-rose)';
    if (status === 'Normal') return 'var(--color-amber)';
    return 'var(--color-emerald)';
  };

  // Dynamic status styling helper for parking
  const getParkingColor = (zoneName) => {
    const zone = simulatorState.parking[zoneName];
    if (!zone) return 'var(--color-cyan)';
    const pct = zone.occupied / zone.capacity;
    if (pct >= 0.9) return 'var(--color-rose)';
    if (pct >= 0.7) return 'var(--color-amber)';
    return 'var(--color-emerald)';
  };

  // Generate SVG path string from node list
  const getSvgPathD = () => {
    if (!routingPath || routingPath.length === 0) return '';
    return routingPath.map((nodeId, idx) => {
      const node = STADIUM_NODES[nodeId];
      if (!node) return '';
      return `${idx === 0 ? 'M' : 'L'} ${node.x} ${node.y}`;
    }).join(' ');
  };

  // Render React Icon matching node type
  const renderNodeIcon = (type, color = '#ffffff') => {
    const props = { size: 14, color };
    switch (type) {
      case 'parking': return <SquarePlay {...props} />;
      case 'gate': return <DoorOpen {...props} />;
      case 'block': return <Armchair {...props} />;
      case 'food': return <Utensils {...props} />;
      case 'medical': return <Activity {...props} color="var(--color-rose)" />;
      case 'info': return <Info {...props} />;
      default: return null;
    }
  };

  const handleNodeClick = (node, e) => {
    e.stopPropagation();
    setSelectedNode(selectedNode?.id === node.id ? null : node);
  };

  return (
    <div className="stadium-map-container glass-card">
      <div className="stadium-map-header">
        <h3 className="text-glow flex items-center gap-2">
          <Navigation size={18} className="text-cyan animate-pulse" />
          Interactive Stadium Command Map
        </h3>
        <div className="map-legend">
          <span className="legend-item"><span className="legend-dot status-clear"></span> Clear</span>
          <span className="legend-item"><span className="legend-dot status-warning"></span> Normal</span>
          <span className="legend-item"><span className="legend-dot status-congested"></span> Congested</span>
          <span className="legend-item"><span className="legend-dot status-incident"></span> Alert</span>
        </div>
      </div>

      <div className="map-wrapper" onClick={() => setSelectedNode(null)}>
        <svg viewBox="0 0 800 500" className="stadium-svg">
          {/* Definitions for Glow Filters */}
          <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="red-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feColorMatrix type="matrix" values="
                1 0 0 0 1
                0 0 0 0 0
                0 0 0 0 0
                0 0 0 1 0" />
              <feMerge>
                <feMergeNode />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* BACKGROUND: Outer landscaping Grid Lines */}
          <rect x="0" y="0" width="800" height="500" fill="#070a13" rx="12" />
          
          {/* Subtle Grid Pattern Overlay */}
          <path d="M 0 100 L 800 100 M 0 200 L 800 200 M 0 300 L 800 300 M 0 400 L 800 400 M 100 0 L 100 500 M 200 0 L 200 500 M 300 0 L 300 500 M 400 0 L 400 500 M 500 0 L 500 500 M 600 0 L 600 500 M 700 0 L 700 500" 
                stroke="rgba(255, 255, 255, 0.015)" strokeWidth="1" fill="none" />

          {/* Network Connection Graph (Underlay) */}
          <g opacity="0.15">
            {STADIUM_EDGES.map((edge, idx) => {
              const fromNode = STADIUM_NODES[edge.from];
              const toNode = STADIUM_NODES[edge.to];
              if (!fromNode || !toNode) return null;
              return (
                <line 
                  key={`edge-${idx}`}
                  x1={fromNode.x} 
                  y1={fromNode.y} 
                  x2={toNode.x} 
                  y2={toNode.y} 
                  stroke="rgba(255, 255, 255, 0.3)" 
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              );
            })}
          </g>

          {/* STADIUM STRUCTURES */}
          {/* Outer Ring Wall */}
          <ellipse cx="400" cy="250" rx="250" ry="170" fill="none" stroke="rgba(255, 255, 255, 0.04)" strokeWidth="16" />
          <ellipse cx="400" cy="250" rx="242" ry="162" fill="rgba(15, 23, 42, 0.3)" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="2" />
          
          {/* Inner Seating Bowl Wall */}
          <ellipse cx="400" cy="250" rx="160" ry="110" fill="rgba(30, 41, 59, 0.4)" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="4" />
          
          {/* Main Field (Soccer Pitch) */}
          <g transform="translate(340, 210)">
            <rect x="0" y="0" width="120" height="80" rx="4" fill="#0f2a1d" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="2" />
            <line x1="60" y1="0" x2="60" y2="80" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1.5" />
            <circle cx="60" cy="40" r="20" fill="none" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1.5" />
          </g>

          {/* Active Navigation Route (Draw Dijkstra Path) */}
          {routingPath && routingPath.length > 0 && (
            <g>
              <path 
                d={getSvgPathD()} 
                fill="none" 
                stroke="var(--color-cyan)" 
                strokeWidth="5" 
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#glow)"
                opacity="0.8"
                className="route-line-pulse"
              />
              <path 
                d={getSvgPathD()} 
                fill="none" 
                stroke="#ffffff" 
                strokeWidth="2.5" 
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="10 8"
                className="route-line-dash"
              />
            </g>
          )}

          {/* WAYPOINTS (Invisible but interactive helpers if needed, drawn small) */}
          {Object.values(STADIUM_NODES).filter(n => n.type === 'waypoint').map(node => (
            <circle 
              key={node.id} 
              cx={node.x} 
              cy={node.y} 
              r="3" 
              fill="rgba(255, 255, 255, 0.15)" 
              opacity="0.5"
            />
          ))}

          {/* RENDER STADIUM FACILITIES / POIs */}
          {Object.values(STADIUM_NODES).filter(n => n.type !== 'waypoint').map(node => {
            const isHovered = hoveredNode === node.id;
            const isSelected = selectedNode?.id === node.id;
            const isStart = startNode === node.id;
            const isEnd = endNode === node.id;

            // Incidents status check
            const locationIncidents = simulatorState.incidents.filter(
              inc => inc.location.toLowerCase().includes(node.id.toLowerCase()) || 
                     node.label.toLowerCase().includes(inc.location.toLowerCase())
            );
            const hasActiveIncident = locationIncidents.some(i => i.status === 'Active');

            return (
              <g 
                key={node.id}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
                onClick={(e) => handleNodeClick(node, e)}
                style={{ cursor: 'pointer' }}
              >
                {/* Visual Highlight Ring for Hover / Selected */}
                {(isHovered || isSelected || isStart || isEnd) && (
                  <circle 
                    cx={node.x} 
                    cy={node.y} 
                    r={node.type === 'parking' ? 26 : 18} 
                    fill="none" 
                    stroke={isStart ? 'var(--color-emerald)' : isEnd ? 'var(--color-rose)' : 'var(--color-cyan)'} 
                    strokeWidth="2" 
                    strokeDasharray="4 2"
                    filter="url(#glow)"
                  />
                )}

                {/* Pulsing incident alarm ring */}
                {hasActiveIncident && (
                  <circle 
                    cx={node.x} 
                    cy={node.y} 
                    r="22" 
                    fill="none" 
                    stroke="var(--color-rose)" 
                    strokeWidth="3" 
                    className="incident-pulse"
                    filter="url(#red-glow)"
                  />
                )}

                {/* RENDER SHAPES BASED ON NODE TYPE */}
                {node.type === 'parking' ? (
                  // PARKING REPRESENTATION
                  <g>
                    <rect 
                      x={node.x - 22} 
                      y={node.y - 18} 
                      width="44" 
                      height="36" 
                      rx="4" 
                      fill="rgba(17, 24, 39, 0.85)" 
                      stroke={getParkingColor(node.id)} 
                      strokeWidth="2" 
                    />
                    <text x={node.x} y={node.y - 4} textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold">
                      {node.id}
                    </text>
                    {/* Parking occupancy progress bar */}
                    {(() => {
                      const zone = simulatorState.parking[node.id];
                      const fillPct = zone ? Math.min(100, (zone.occupied / zone.capacity) * 100) : 0;
                      return (
                        <g>
                          <rect x={node.x - 16} y={node.y + 6} width="32" height="4" rx="1" fill="#374151" />
                          <rect 
                            x={node.x - 16} 
                            y={node.y + 6} 
                            width={32 * (fillPct / 100)} 
                            height="4" 
                            rx="1" 
                            fill={getParkingColor(node.id)} 
                          />
                        </g>
                      );
                    })()}
                  </g>
                ) : node.type === 'gate' ? (
                  // GATE REPRESENTATION (Circle with wait times)
                  <g>
                    {/* Outer status ring */}
                    <circle 
                      cx={node.x} 
                      cy={node.y} 
                      r="14" 
                      fill="rgba(17, 24, 39, 0.9)" 
                      stroke={getGateColor(node.id)} 
                      strokeWidth="2" 
                    />
                    <text x={node.x} y={node.y + 3} textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="bold">
                      {node.id.replace('Gate', '')}
                    </text>
                    {/* Small tag showing wait times */}
                    <g transform={`translate(${node.x}, ${node.y - 20})`}>
                      <rect x="-14" y="-7" width="28" height="11" rx="2" fill="rgba(17, 24, 39, 0.9)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                      <text x="0" y="1" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="bold">
                        {simulatorState.gates[node.id]?.waitTime}m
                      </text>
                    </g>
                  </g>
                ) : node.type === 'block' ? (
                  // SEATING BLOCKS
                  <g>
                    <rect 
                      x={node.x - 14} 
                      y={node.y - 12} 
                      width="28" 
                      height="24" 
                      rx="3" 
                      fill="rgba(30, 41, 59, 0.85)" 
                      stroke="rgba(255,255,255,0.15)" 
                      strokeWidth="1" 
                    />
                    <text x={node.x} y={node.y + 4} textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold">
                      {node.id.replace('Block', '')}
                    </text>
                  </g>
                ) : (
                  // AMENITIES & OTHERS (Small circle icon anchors)
                  <g>
                    <circle 
                      cx={node.x} 
                      cy={node.y} 
                      r="11" 
                      fill={hasActiveIncident ? 'rgba(239, 68, 68, 0.2)' : 'rgba(17, 24, 39, 0.8)'} 
                      stroke={hasActiveIncident ? 'var(--color-rose)' : 'rgba(255, 255, 255, 0.3)'} 
                      strokeWidth="1.5" 
                    />
                    {/* Sub-icons or simple letter tags */}
                    <g transform={`translate(${node.x - 7}, ${node.y - 7})`}>
                      {renderNodeIcon(node.type, hasActiveIncident ? 'var(--color-rose)' : '#ffffff')}
                    </g>
                  </g>
                )}

                {/* Node Text Label on Hover */}
                {isHovered && (
                  <g transform={`translate(${node.x}, ${node.y + (node.type === 'parking' ? 26 : 20)})`} style={{ pointerEvents: 'none' }}>
                    <rect x="-55" y="-7" width="110" height="15" rx="3" fill="rgba(15, 23, 42, 0.95)" stroke="var(--color-cyan)" strokeWidth="1" />
                    <text x="0" y="3" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="bold">
                      {node.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* START / END MAP PIN GRAPHICS */}
          {startNode && (() => {
            const node = STADIUM_NODES[startNode];
            if (!node) return null;
            return (
              <g transform={`translate(${node.x}, ${node.y - 12})`} style={{ pointerEvents: 'none' }}>
                <circle cx="0" cy="-6" r="8" fill="var(--color-emerald)" filter="url(#glow)" />
                <text x="0" y="-3" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="bold">S</text>
                <path d="M 0 2 L -4 -4 L 4 -4 Z" fill="var(--color-emerald)" />
              </g>
            );
          })()}

          {/* DESTINATION MARKER */}
          {endNode && (() => {
            const node = STADIUM_NODES[endNode];
            if (!node) return null;
            return (
              <g transform={`translate(${node.x}, ${node.y - 12})`} style={{ pointerEvents: 'none' }}>
                <circle cx="0" cy="-6" r="8" fill="var(--color-rose)" filter="url(#glow)" />
                <text x="0" y="-3" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="bold">D</text>
                <path d="M 0 2 L -4 -4 L 4 -4 Z" fill="var(--color-rose)" />
              </g>
            );
          })()}
        </svg>

        {/* FLOATING ACTION TOOLTIP ON SELECT NODE */}
        {selectedNode && (
          <div 
            className="map-tooltip glass-card"
            style={{
              position: 'absolute',
              left: `${Math.min(70, Math.max(10, (selectedNode.x / 800) * 100))}%`,
              top: `${Math.min(70, Math.max(10, (selectedNode.y / 500) * 100))}%`,
              transform: 'translate(-50%, -110%)',
              zIndex: 10
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tooltip-title flex items-center justify-between gap-4">
              <span>{selectedNode.label}</span>
              <button className="text-muted" onClick={() => setSelectedNode(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14 }}>&times;</button>
            </div>
            
            {/* Meta information based on node type */}
            <div className="tooltip-body text-xs text-muted mb-2">
              {selectedNode.type === 'gate' && (
                <div>
                  <p>Wait Time: <strong className="text-white">{simulatorState.gates[selectedNode.id]?.waitTime} mins</strong></p>
                  <p>Staffing: <strong className="text-white">{simulatorState.gates[selectedNode.id]?.staffCount} Crew</strong></p>
                  <p>Status: <span style={{ color: getGateColor(selectedNode.id) }}>{simulatorState.gates[selectedNode.id]?.status}</span></p>
                </div>
              )}
              {selectedNode.type === 'parking' && (
                <div>
                  <p>Occupied: <strong className="text-white">{simulatorState.parking[selectedNode.id]?.occupied} / {simulatorState.parking[selectedNode.id]?.capacity}</strong></p>
                  <p>Capacity: <strong className="text-white">{Math.round((simulatorState.parking[selectedNode.id]?.occupied / simulatorState.parking[selectedNode.id]?.capacity) * 100)}%</strong></p>
                </div>
              )}
              {selectedNode.type === 'food' && (
                <p>Wait Time: <strong className="text-white">{simulatorState.foodCourts[selectedNode.id]?.waitTime} mins</strong></p>
              )}
              {selectedNode.type === 'block' && (
                <p>Location: Inner Bowl Section</p>
              )}
              {selectedNode.type === 'restroom' && (
                <p>Type: Standard & ADA Accessible</p>
              )}
              {selectedNode.type === 'medical' && (
                <p className="text-rose">Equipped First Aid & Medical Staff</p>
              )}
            </div>

            <div className="tooltip-actions flex gap-1">
              <button 
                className="btn-tooltip btn-green flex items-center gap-1 text-2xs"
                onClick={() => {
                  onSelectStart(selectedNode.id);
                  setSelectedNode(null);
                }}
              >
                <MapPin size={10} /> Set Start
              </button>
              <button 
                className="btn-tooltip btn-blue flex items-center gap-1 text-2xs"
                onClick={() => {
                  onSelectEnd(selectedNode.id);
                  setSelectedNode(null);
                }}
              >
                <Navigation size={10} /> Set Destination
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ACTIVE PATH INFO & CONTROLS FOOTER */}
      {routingPath && routingPath.length > 0 && (
        <div className="routing-footer flex items-center justify-between glass-card p-2 text-xs mt-2 border-cyan animate-pulse">
          <div className="flex items-center gap-2">
            <span className="badge badge-cyan flex items-center gap-1"><Navigation size={12} /> Route Active</span>
            <span>
              From <strong>{STADIUM_NODES[startNode]?.label}</strong> to <strong>{STADIUM_NODES[endNode]?.label}</strong>
            </span>
          </div>
          <button className="btn btn-secondary p-1 text-2xs" onClick={onClearRouting}>
            Clear Route
          </button>
        </div>
      )}
    </div>
  );
}

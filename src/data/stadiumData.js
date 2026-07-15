export const STADIUM_NODES = {
  // Parking Zones
  P1: { id: 'P1', label: 'Parking P1', type: 'parking', x: 680, y: 90, icon: 'SquarePark' },
  P2: { id: 'P2', label: 'Parking P2', type: 'parking', x: 680, y: 410, icon: 'SquarePark' },
  P3: { id: 'P3', label: 'Parking P3', type: 'parking', x: 120, y: 410, icon: 'SquarePark' },
  P4: { id: 'P4', label: 'Parking P4', type: 'parking', x: 120, y: 90, icon: 'SquarePark' },

  // Entry Gates
  GateA: { id: 'GateA', label: 'Gate A', type: 'gate', x: 400, y: 80, icon: 'DoorOpen' },
  GateB: { id: 'GateB', label: 'Gate B', type: 'gate', x: 620, y: 250, icon: 'DoorOpen' },
  GateC: { id: 'GateC', label: 'Gate C', type: 'gate', x: 400, y: 420, icon: 'DoorOpen' },
  GateD: { id: 'GateD', label: 'Gate D', type: 'gate', x: 180, y: 250, icon: 'DoorOpen' },

  // Seating Blocks (Stadium interior)
  BlockA: { id: 'BlockA', label: 'Block A (North)', type: 'block', x: 400, y: 175, icon: 'Armchair' },
  BlockB: { id: 'BlockB', label: 'Block B (Northeast)', type: 'block', x: 485, y: 205, icon: 'Armchair' },
  BlockC: { id: 'BlockC', label: 'Block C (Southeast)', type: 'block', x: 485, y: 295, icon: 'Armchair' },
  BlockD: { id: 'BlockD', label: 'Block D (South)', type: 'block', x: 400, y: 325, icon: 'Armchair' },
  BlockE: { id: 'BlockE', label: 'Block E (Southwest)', type: 'block', x: 315, y: 295, icon: 'Armchair' },
  BlockF: { id: 'BlockF', label: 'Block F (Northwest)', type: 'block', x: 315, y: 205, icon: 'Armchair' },

  // Food Courts
  FC1: { id: 'FC1', label: 'Food Court FC-1', type: 'food', x: 470, y: 110, icon: 'Utensils' },
  FC2: { id: 'FC2', label: 'Food Court FC-2', type: 'food', x: 570, y: 200, icon: 'Utensils' },
  FC3: { id: 'FC3', label: 'Food Court FC-3', type: 'food', x: 230, y: 300, icon: 'Utensils' },

  // Restrooms
  R1: { id: 'R1', label: 'Restroom R1', type: 'restroom', x: 450, y: 150, icon: 'Restroom' },
  R2: { id: 'R2', label: 'Restroom R2', type: 'restroom', x: 460, y: 340, icon: 'Restroom' },
  R3: { id: 'R3', label: 'Restroom R3', type: 'restroom', x: 340, y: 340, icon: 'Restroom' },
  R4: { id: 'R4', label: 'Restroom R4', type: 'restroom', x: 350, y: 150, icon: 'Restroom' },

  // Medical Centers
  MC1: { id: 'MC1', label: 'Medical Center MC-1', type: 'medical', x: 370, y: 330, icon: 'Activity' },

  // Lost & Found / Info Desk
  LF1: { id: 'LF1', label: 'Info & Lost Found', type: 'info', x: 590, y: 270, icon: 'Info' },

  // Outer Path Navigation Waypoints (to wrap around stadium)
  W_NE: { id: 'W_NE', label: 'Waypoint NE', type: 'waypoint', x: 550, y: 150 },
  W_SE: { id: 'W_SE', label: 'Waypoint SE', type: 'waypoint', x: 550, y: 350 },
  W_SW: { id: 'W_SW', label: 'Waypoint SW', type: 'waypoint', x: 250, y: 350 },
  W_NW: { id: 'W_NW', label: 'Waypoint NW', type: 'waypoint', x: 250, y: 150 }
};

// Graph representation for Dijkstra
export const STADIUM_EDGES = [
  // Connect outer parking zones to closest outer waypoints / gates
  { from: 'P1', to: 'W_NE', weight: 80 },
  { from: 'P1', to: 'GateA', weight: 120 },
  { from: 'P2', to: 'W_SE', weight: 80 },
  { from: 'P2', to: 'GateC', weight: 120 },
  { from: 'P3', to: 'W_SW', weight: 80 },
  { from: 'P3', to: 'GateC', weight: 120 },
  { from: 'P4', to: 'W_NW', weight: 80 },
  { from: 'P4', to: 'GateA', weight: 120 },

  // Outer ring routing between gates and waypoints
  { from: 'GateA', to: 'W_NE', weight: 60 },
  { from: 'GateA', to: 'W_NW', weight: 60 },
  { from: 'W_NE', to: 'GateB', weight: 70 },
  { from: 'GateB', to: 'W_SE', weight: 70 },
  { from: 'W_SE', to: 'GateC', weight: 60 },
  { from: 'GateC', to: 'W_SW', weight: 60 },
  { from: 'W_SW', to: 'GateD', weight: 70 },
  { from: 'GateD', to: 'W_NW', weight: 70 },

  // Gate to inner Block entrances
  { from: 'GateA', to: 'BlockA', weight: 50 },
  { from: 'GateA', to: 'FC1', weight: 35 },
  { from: 'GateB', to: 'BlockB', weight: 60 },
  { from: 'GateB', to: 'BlockC', weight: 60 },
  { from: 'GateB', to: 'LF1', weight: 25 },
  { from: 'GateC', to: 'BlockD', weight: 50 },
  { from: 'GateD', to: 'BlockE', weight: 60 },
  { from: 'GateD', to: 'BlockF', weight: 60 },

  // Inner ring transitions between Seating Blocks
  { from: 'BlockA', to: 'BlockB', weight: 45 },
  { from: 'BlockB', to: 'BlockC', weight: 55 },
  { from: 'BlockC', to: 'BlockD', weight: 45 },
  { from: 'BlockD', to: 'BlockE', weight: 45 },
  { from: 'BlockE', to: 'BlockF', weight: 55 },
  { from: 'BlockF', to: 'BlockA', weight: 45 },

  // Restroom connections
  { from: 'BlockB', to: 'R1', weight: 20 },
  { from: 'W_NE', to: 'R1', weight: 15 },
  { from: 'BlockC', to: 'R2', weight: 20 },
  { from: 'W_SE', to: 'R2', weight: 15 },
  { from: 'BlockE', to: 'R3', weight: 20 },
  { from: 'BlockD', to: 'MC1', weight: 20 },
  { from: 'W_SW', to: 'R3', weight: 15 },
  { from: 'W_SW', to: 'MC1', weight: 25 },
  { from: 'BlockF', to: 'R4', weight: 20 },
  { from: 'W_NW', to: 'R4', weight: 15 },

  // Food Court outer connections
  { from: 'W_NE', to: 'FC2', weight: 30 },
  { from: 'W_SW', to: 'FC3', weight: 30 }
];

// Dijkstra's Shortest Path Algorithm
export function findShortestPath(startId, endId) {
  if (!STADIUM_NODES[startId] || !STADIUM_NODES[endId]) return null;

  const distances = {};
  const previous = {};
  const queue = [];

  // Initialize
  Object.keys(STADIUM_NODES).forEach(nodeId => {
    distances[nodeId] = Infinity;
    previous[nodeId] = null;
    queue.push(nodeId);
  });
  distances[startId] = 0;

  // Build adj list
  const adj = {};
  Object.keys(STADIUM_NODES).forEach(nodeId => {
    adj[nodeId] = [];
  });
  STADIUM_EDGES.forEach(edge => {
    adj[edge.from].push({ node: edge.to, weight: edge.weight });
    adj[edge.to].push({ node: edge.from, weight: edge.weight }); // Undirected graph
  });

  while (queue.length > 0) {
    // Find node in queue with min distance
    queue.sort((a, b) => distances[a] - distances[b]);
    const u = queue.shift();

    if (u === endId) {
      // Reconstruct path
      const path = [];
      let curr = endId;
      while (curr !== null) {
        path.unshift(curr);
        curr = previous[curr];
      }
      return {
        path,
        distance: distances[endId]
      };
    }

    if (distances[u] === Infinity) break;

    adj[u].forEach(neighbor => {
      const alt = distances[u] + neighbor.weight;
      if (alt < distances[neighbor.node]) {
        distances[neighbor.node] = alt;
        previous[neighbor.node] = u;
      }
    });
  }

  return null;
}

// Stadium Policies / Rules RAG mock dataset
export const STADIUM_POLICIES = `
1. Entry & Security Policies:
- Clear bag policy is enforced. Bags must be clear plastic, vinyl, or PVC and not exceed 12" x 6" x 12".
- Gates open 2 hours prior to the event start.
- Gate C is fully ADA wheelchair accessible and has dedicated ramps.
- Re-entry is not permitted under any circumstances once ticket is scanned.

2. Parking & Vehicles:
- Parking zones open 4 hours prior to event start.
- Zone P1 is preferred for Gate A access. Zone P2 is closest to Gate B.
- Zone P3 has dedicated electric vehicle (EV) charging stations.
- Zone P4 is reserved for premium ticket holders and VIPs.

3. Health & Safety:
- The main Medical Center (MC-1) is located at Block D (South side).
- First Aid staff are deployed throughout the stadium concourse.
- In case of an evacuation, follow exit markings towards the nearest gate.

4. Lost & Found:
- The main Info Desk and Lost & Found (LF1) is located in the East concourse near Gate B.
- Spectators can report lost items at the desk or online through the assistant.
- Items are stored for up to 30 days after the event.

5. Accessibility Assistance:
- Accessible restrooms are available at R1, R2, and R3.
- Wheelchair escorts can be requested at Gate C or from any guest services staff.
`;

import { STADIUM_POLICIES } from '../data/stadiumData';

// Format simulator state for the prompt context
function formatSimulatorState(state) {
  const gateInfo = Object.entries(state.gates)
    .map(([name, data]) => `- ${name}: Status is ${data.status}, waiting time is ${data.waitTime} minutes, staff count is ${data.staffCount}`)
    .join('\n');

  const parkingInfo = Object.entries(state.parking)
    .map(([name, data]) => `- ${name}: Capacity is ${data.capacity}, currently occupied ${data.occupied} (${Math.round((data.occupied / data.capacity) * 100)}% occupied)`)
    .join('\n');

  const foodInfo = Object.entries(state.foodCourts)
    .map(([name, data]) => `- ${name}: Wait time is ${data.waitTime} minutes`)
    .join('\n');

  const activeIncidents = state.incidents.length > 0
    ? state.incidents.map(inc => `- [${inc.type}] in ${inc.location}: "${inc.description}" (Status: ${inc.status})`).join('\n')
    : '- No active operational incidents.';

  return `
--- LIVE STADIUM SIMULATION STATE ---
Event Phase: ${state.eventPhase}

Gates Status:
${gateInfo}

Parking Zones Status:
${parkingInfo}

Food Courts Status:
${foodInfo}

Active Incidents:
${activeIncidents}
-------------------------------------
`;
}

// System instructions for Gemini based on role
function getSystemPrompt(role, state) {
  const formattedState = formatSimulatorState(state);

  if (role === 'operator') {
    return `You are the AI Stadium Operations Copilot, an expert AI operational assistant designed for stadium managers and crew.
Your goal is to help staff monitor conditions, manage crowds, coordinate staff deployments, and track security/medical incidents.
Use the live stadium data below to answer queries. Be concise, actionable, and analytical. Suggest staff deployment changes or security action if queues are long or incidents are active.

${formattedState}

General Policies & Stadium Reference:
${STADIUM_POLICIES}

Response guidelines:
- Address the user as staff/operator.
- Highlight metrics, queue bottlenecks, and safety details.
- If recommending staff re-deployment, base it on gate wait times (e.g. move staff from clear gates to congested ones).
- Format response with clear markdown lists and bold text.`;
  } else {
    return `You are the AI Stadium Visitor Assistant, a friendly, helpful guide for spectators attending the event.
Your goal is to help visitors navigate the stadium, find empty parking, avoid long queues, locate amenities (food, restrooms, medical), and report lost items.
Use the live stadium data below to answer queries. Be welcoming, concise, and direct.

${formattedState}

General Policies & Stadium Reference:
${STADIUM_POLICIES}

Response guidelines:
- Address the user as a visitor/spectator.
- Always recommend gates and food courts with the SHORTEST wait time.
- Recommend parking zones with the lowest occupancy close to their desired gate.
- Give simple walking directions using blocks and gates.
- Format response with bullet points and bold text for readability.`;
  }
}

// Local simulation fallback when no Gemini key is provided
function getLocalFallbackResponse(query, role, state) {
  const q = query.toLowerCase();
  const stateContext = formatSimulatorState(state);

  // Helper values
  const gatesList = Object.entries(state.gates).map(([name, data]) => ({ name, ...data }));
  const bestGate = [...gatesList].sort((a, b) => a.waitTime - b.waitTime)[0];
  const busiestGate = [...gatesList].sort((a, b) => b.waitTime - a.waitTime)[0];

  const parkingList = Object.entries(state.parking).map(([name, data]) => ({
    name,
    occupiedPct: (data.occupied / data.capacity) * 100,
    available: data.capacity - data.occupied,
    ...data
  }));
  const bestParking = [...parkingList].sort((a, b) => a.occupiedPct - b.occupiedPct)[0];

  const foodList = Object.entries(state.foodCourts).map(([name, data]) => ({ name, ...data }));
  const bestFood = [...foodList].sort((a, b) => a.waitTime - b.waitTime)[0];

  const activeIncidentsCount = state.incidents.filter(i => i.status === 'Active').length;

  if (role === 'operator') {
    // Operations Agent Response
    if (q.includes('status') || q.includes('summary') || q.includes('report') || q.includes('busiest')) {
      return `### Stadium Status Summary (${state.eventPhase} Phase)
- **Gate Queues**: **${busiestGate.name}** is the most congested with a **${busiestGate.waitTime} min** wait time. **${bestGate.name}** is currently clear (**${bestGate.waitTime} min**).
- **Parking**: Zone **${bestParking.name}** is best for arrivals with **${bestParking.available}** spaces remaining.
- **Incidents**: There are currently **${activeIncidentsCount}** active incidents requiring attention.
- **Staffing Recommendation**: Recommend deploying additional crew members to **${busiestGate.name}** to mitigate delays.`;
    }

    if (q.includes('deploy') || q.includes('staff') || q.includes('allocate') || q.includes('reallocate')) {
      const recommendations = gatesList
        .filter(g => g.waitTime > 20 && g.staffCount <= 2)
        .map(g => `- **${g.name}** has a high wait time of **${g.waitTime} mins** but only **${g.staffCount} staff** members allocated. Deploy at least 2 more crew members here immediately.`);

      if (recommendations.length > 0) {
        return `### Operational Recommendation: Staff Redeployment\n${recommendations.join('\n')}\n- *Tip: You can reallocate staff from **${bestGate.name}** (wait time: ${bestGate.waitTime} mins, staff count: ${bestGate.staffCount}) to help balance the load.*`;
      } else {
        return `### Staffing Level Status
All gates are adequately staffed for current load. **${busiestGate.name}** is carrying the highest load (${busiestGate.waitTime} mins, ${busiestGate.staffCount} staff), but no severe bottlenecks are detected.`;
      }
    }

    if (q.includes('incident') || q.includes('accident') || q.includes('medical') || q.includes('security')) {
      if (state.incidents.length === 0) {
        return `### Incident Log
No active incidents reported. All areas are clear.`;
      }
      const list = state.incidents.map(inc => `- **[${inc.type}]** in **${inc.location}**: ${inc.description} (Status: *${inc.status}*)`).join('\n');
      return `### Active Incidents (${activeIncidentsCount})
${list}
\n*Actions required: Ensure medical response is dispatched if any medical alerts remain Open.*`;
    }

    if (q.includes('parking') || q.includes('p1') || q.includes('p2') || q.includes('p3')) {
      const parkSummary = parkingList.map(p => `- **${p.name}**: ${Math.round(p.occupiedPct)}% full (${p.available} empty spaces)`).join('\n');
      return `### Parking Utilization Report
${parkSummary}
\n**Recommendation**: Guide incoming traffic away from Zones nearing 90% capacity towards Zone **${bestParking.name}**.`;
    }

    return `### AI Operations Copilot
I am online and monitoring the **${state.eventPhase}** phase. Here are some commands I can help with:
- "Show current stadium status summary"
- "Recommend staff deployment changes"
- "Summarize active incidents"
- "Get parking utilization report"

*Note: You can simulate changing conditions in the **Simulation Controls** on the left to see how these recommendations adapt in real time!*`;

  } else {
    // Visitor Agent Response
    if (q.includes('gate') || q.includes('enter') || q.includes('entrance') || q.includes('queue')) {
      return `Welcome! Based on live queue traffic:
- **${bestGate.name}** is your best entry point with only a **${bestGate.waitTime}-minute** wait.
- **${busiestGate.name}** is currently busy with a **${busiestGate.waitTime}-minute** wait.
- *Recommendation*: Head to **${bestGate.name}** to enter the stadium. If you have mobility needs, **Gate C** has dedicated accessibility ramps and a **${state.gates['GateC'].waitTime}-minute** wait.`;
    }

    if (q.includes('park') || q.includes('car') || q.includes('vehicle') || q.includes('parking')) {
      const accessibleNote = q.includes('accessible') || q.includes('handicap') || q.includes('disabled')
        ? '\n- Note: Accessible parking stalls are available in all zones closest to the entrances, with Zone P2 and P3 having direct level walkways to Gate C.'
        : '';
      return `Here is the parking recommendation for today's event:
- Zone **${bestParking.name}** is the least crowded with **${bestParking.available}** spots available.
- Zone **P1** is closest to Gate A, while Zone **P2** is closest to Gate B.
- *Tip*: Park in **Zone ${bestParking.name === 'P4' ? 'P2' : bestParking.name}** to avoid queues.${accessibleNote}`;
    }

    if (q.includes('restroom') || q.includes('toilet') || q.includes('washroom') || q.includes('bath')) {
      return `Restrooms are located in the main concourse:
- **Restroom R1** is located near Block B (Northeast).
- **Restroom R2** is located near Block C (Southeast) - *Accessible facilities included*.
- **Restroom R3** is located near Block E (Southwest) - *Accessible facilities included*.
- **Restroom R4** is located near Block F (Northwest).
- *Directions*: If you are near Block C, **Restroom R2** is just 40 meters away.`;
    }

    if (q.includes('food') || q.includes('stall') || q.includes('eat') || q.includes('drink') || q.includes('court')) {
      return `Hungry? Here is the queue status at our food courts:
- **${bestFood.name}** has the shortest waiting line (**${bestFood.waitTime} minutes**).
- Other food courts: ${foodList.filter(f => f.name !== bestFood.name).map(f => `${f.name} (${f.waitTime} min wait)`).join(', ')}.
- *Recommendation*: Head to **${bestFood.name}** to grab food quickly!`;
    }

    if (q.includes('medical') || q.includes('doctor') || q.includes('first aid') || q.includes('hospital')) {
      return `### First Aid & Medical Assistance
- The primary **Medical Center (MC-1)** is located on the south side of the stadium concourse near **Block D / E**.
- Staff are on stand-by. If this is an immediate emergency, please alert the nearest stadium steward or use the Operations panel to alert the medical dispatch.`;
    }

    if (q.includes('lost') || q.includes('found') || q.includes('wallet') || q.includes('bag') || q.includes('phone')) {
      return `### Lost & Found Support
- The main **Information Desk and Lost & Found (LF1)** is located in the East concourse, right next to **Gate B**.
- You can report a lost item using the **"Report Lost Item"** button on this screen, and our stadium crew will be alerted!`;
    }

    if (q.includes('accessibility') || q.includes('wheelchair') || q.includes('disabled') || q.includes('ramp')) {
      return `### Accessibility Services
- **Accessible Entry**: **Gate C** is fully ADA accessible with dedicated ramps.
- **Seating**: Wheelchair-accessible seating is available in Blocks C and E.
- **Restrooms**: Accessible restrooms are located at **R2** (Southeast) and **R3** (Southwest).
- **Assistance**: You can request guest services for a wheelchair escort at any entry gate.`;
    }

    return `Hi! I am your **AI Stadium Copilot**. I can help you find your way and avoid queues today!
You can ask me questions like:
- "Which gate has the shortest waiting time?"
- "Where is the nearest restroom from Block C?"
- "Which food court is least crowded?"
- "Where should I park?"
- "How do I report a lost phone?"

*Select a facility or gate on the map on the left to set your start/destination and get path directions!*`;
  }
}

// Primary Chat Completion handler
export async function getCopilotResponse(message, role, simulatorState, apiKey) {
  // If no apiKey is provided, fall back to the intelligent local simulation engine
  if (!apiKey || apiKey.trim() === '') {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          text: getLocalFallbackResponse(message, role, simulatorState),
          isSimulated: true
        });
      }, 700); // Small delay to feel like natural AI thinking
    });
  }

  try {
    const systemPrompt = getSystemPrompt(role, simulatorState);
    const apiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey.trim()}`;

    const payload = {
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `${systemPrompt}\n\nUser Query: "${message}"\n\nProvide your response now:`
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        topP: 0.95,
        maxOutputTokens: 1000
      }
    };

    const response = await fetch(apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData?.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!replyText) {
      throw new Error("Could not parse response structure from Gemini API.");
    }

    return {
      text: replyText,
      isSimulated: false
    };

  } catch (error) {
    console.error("Gemini API Error, falling back to local simulator:", error);
    return {
      text: `*(Error contacting Gemini API: ${error.message}. Falling back to Local Copilot engine)*\n\n` + 
            getLocalFallbackResponse(message, role, simulatorState),
      isSimulated: true,
      isError: true
    };
  }
}

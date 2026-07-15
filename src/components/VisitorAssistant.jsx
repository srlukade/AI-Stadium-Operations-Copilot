import React, { useState } from 'react';
import { 
  Send, 
  MapPin, 
  Navigation, 
  Smile, 
  Search, 
  Accessibility, 
  AlertCircle,
  HelpCircle,
  Clock,
  MessageSquare
} from 'lucide-react';
import { STADIUM_NODES } from '../data/stadiumData';
import { getCopilotResponse } from '../services/copilotService';

export default function VisitorAssistant({ 
  simulatorState, 
  setSimulatorState, 
  apiKey,
  startNode,
  endNode,
  onSelectStart,
  onSelectEnd,
  onCalculateRoute,
  onClearRouting
}) {
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'ai',
      text: "👋 Welcome to the Stadium! I'm your AI Copilot.\n\nAsk me anything about gate queue times, parking spots, restrooms, or food court wait times to enjoy a hassle-free event! \n\n*Shortcut: Try selecting gates or parking on the map to calculate walking routes!*",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [showLostForm, setShowLostForm] = useState(false);
  const [showAccessForm, setShowAccessForm] = useState(false);

  // Lost item states
  const [lostDescription, setLostDescription] = useState('');
  const [lostLocation, setLostLocation] = useState('Block A');
  const [lostContact, setLostContact] = useState('');

  // Accessibility assistance states
  const [accessBlock, setAccessBlock] = useState('Block A');
  const [accessDetails, setAccessDetails] = useState('');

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
      const response = await getCopilotResponse(msg, 'visitor', simulatorState, apiKey);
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

  // Lost item form submission
  const handleSubmitLostItem = (e) => {
    e.preventDefault();
    if (!lostDescription.trim()) return;

    const newIncident = {
      id: `inc-lost-${Date.now()}`,
      type: 'Lost Property',
      location: lostLocation,
      description: `${lostDescription} (Contact: ${lostContact || 'Not provided'})`,
      status: 'Active'
    };

    setSimulatorState(prev => ({
      ...prev,
      incidents: [newIncident, ...prev.incidents]
    }));

    // Trigger AI notification response
    setChatHistory(prev => [
      ...prev,
      {
        sender: 'ai',
        text: `✅ **Lost Property Logged**: I've registered your lost **"${lostDescription}"** at **${lostLocation}** in our Operations system. Stadium safety staff have been alerted to keep a lookout. Check the Info & Lost Found desk near **Gate B** during the event!`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    setLostDescription('');
    setLostContact('');
    setShowLostForm(false);
  };

  // Accessibility request submission
  const handleSubmitAccessRequest = (e) => {
    e.preventDefault();
    
    const newIncident = {
      id: `inc-access-${Date.now()}`,
      type: 'Accessibility Support',
      location: accessBlock,
      description: `Spectator requested wheelchair/mobility escort. Details: ${accessDetails || 'General assistance requested.'}`,
      status: 'Active'
    };

    setSimulatorState(prev => ({
      ...prev,
      incidents: [newIncident, ...prev.incidents]
    }));

    setChatHistory(prev => [
      ...prev,
      {
        sender: 'ai',
        text: `♿ **Accessibility Assistance Requested**: Deployed guest services to **${accessBlock}** for wheelchair/mobility support. A staff member is on their way to assist you shortly.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    setAccessDetails('');
    setShowAccessForm(false);
  };

  // Filter nodes for routing selectors
  const selectableNodes = Object.values(STADIUM_NODES)
    .filter(n => n.type !== 'waypoint')
    .sort((a, b) => a.label.localeCompare(b.label));

  return (
    <div className="visitor-assistant grid grid-cols-2 gap-4">
      {/* LEFT COLUMN: VISITOR CHAT BOT */}
      <div className="glass-card p-4 flex flex-col" style={{ minHeight: '440px' }}>
        <h4 className="flex items-center gap-2 mb-3 text-xs font-bold text-glow">
          <Smile size={15} className="text-emerald" />
          AI Spectator Companion Copilot
        </h4>

        {/* Short queries chips */}
        <div className="chat-shortcuts flex gap-1 mb-2">
          <button 
            className="badge badge-emerald text-3xs cursor-pointer hover-glow"
            onClick={() => handleSendMessage("Which gate has the shortest queue?")}
            disabled={isLoading}
          >
            🚪 Fastest Gate
          </button>
          <button 
            className="badge badge-emerald text-3xs cursor-pointer hover-glow"
            onClick={() => handleSendMessage("Where is the nearest restroom from Block C?")}
            disabled={isLoading}
          >
            🚻 Restrooms
          </button>
          <button 
            className="badge badge-emerald text-3xs cursor-pointer hover-glow"
            onClick={() => handleSendMessage("Suggest a food court with lowest wait time")}
            disabled={isLoading}
          >
            🍔 Shortest Food Queue
          </button>
        </div>

        {/* Message Log */}
        <div className="chat-messages flex-1 overflow-y-auto pr-1 mb-3 flex flex-col gap-2 bg-dark rounded p-3 border-card max-h-72">
          {chatHistory.map((msg, index) => (
            <div 
              key={index} 
              className={`chat-bubble flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div className={`p-2 rounded max-w-xs text-xs ${
                msg.sender === 'user' ? 'bg-emerald-btn text-white' : 'bg-card text-slate-200 border-card'
              }`}>
                <div className="whitespace-pre-line text-2xs leading-relaxed">
                  {msg.text.replace(/### (.*)/g, '$1').replace(/\*\*(.*?)\*\*/g, '$1')}
                </div>
                {msg.isSimulated && (
                  <div className="text-4xs text-emerald text-right mt-1 opacity-70">
                    Local Smart Copilot
                  </div>
                )}
              </div>
              <span className="text-4xs text-muted mt-0.5 px-1">{msg.time}</span>
            </div>
          ))}
          {isLoading && (
            <div className="chat-bubble items-start">
              <div className="bg-card text-muted p-2 rounded text-xs border-card animate-pulse">
                Consulting stadium systems...
              </div>
            </div>
          )}
        </div>

        {/* User Input Input Area */}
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
            placeholder="Ask Copilot for directions, food wait times..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            disabled={isLoading}
          />
          <button type="submit" className="btn btn-emerald px-3 flex items-center justify-center" disabled={isLoading}>
            <Send size={12} />
          </button>
        </form>
      </div>

      {/* RIGHT COLUMN: ROUTING TOOL & LOST / ASSISTANCE FORMS */}
      <div className="flex flex-col gap-4">
        {/* WAYPOINT ROUTING UTILITY */}
        <div className="glass-card p-4">
          <h4 className="flex items-center gap-2 mb-3 text-xs font-bold text-glow">
            <Navigation size={14} className="text-cyan animate-pulse" />
            Stadium Route Wayfinder
          </h4>
          <p className="text-3xs text-muted mb-3">
            Select points on the map, or choose below to calculate walking directions around the venue.
          </p>

          <div className="grid grid-cols-2 gap-2 mb-3">
            <div>
              <label className="text-4xs text-muted block mb-1">START POINT</label>
              <select 
                className="form-control w-full text-2xs p-1"
                value={startNode || ''}
                onChange={(e) => onSelectStart(e.target.value || null)}
              >
                <option value="">-- Choose Start --</option>
                {selectableNodes.map(node => (
                  <option key={`start-${node.id}`} value={node.id}>
                    {node.label} ({node.type})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-4xs text-muted block mb-1">DESTINATION</label>
              <select 
                className="form-control w-full text-2xs p-1"
                value={endNode || ''}
                onChange={(e) => onSelectEnd(e.target.value || null)}
              >
                <option value="">-- Choose Destination --</option>
                {selectableNodes.map(node => (
                  <option key={`end-${node.id}`} value={node.id}>
                    {node.label} ({node.type})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <button 
              className="btn btn-cyan text-xs flex-1 py-1-5 flex items-center justify-center gap-1"
              onClick={onCalculateRoute}
              disabled={!startNode || !endNode}
            >
              <Navigation size={12} /> Find Shortest Route
            </button>
            {(startNode || endNode) && (
              <button 
                className="btn btn-secondary text-xs py-1-5"
                onClick={onClearRouting}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* SUPPORT SERVICES PANEL */}
        <div className="glass-card p-4 flex-1 flex flex-col justify-start">
          <h4 className="flex items-center gap-2 mb-3 text-xs font-bold text-glow">
            <HelpCircle size={14} className="text-emerald" />
            Visitor Support Desk
          </h4>

          <div className="flex gap-2 mb-4">
            <button 
              className="btn btn-secondary flex-1 text-2xs py-2 flex items-center justify-center gap-1"
              onClick={() => {
                setShowLostForm(prev => !prev);
                setShowAccessForm(false);
              }}
            >
              💼 Report Lost Item
            </button>
            <button 
              className="btn btn-secondary flex-1 text-2xs py-2 flex items-center justify-center gap-1"
              onClick={() => {
                setShowAccessForm(prev => !prev);
                setShowLostForm(false);
              }}
            >
              <Accessibility size={12} className="text-emerald" /> Mobility Escort
            </button>
          </div>

          {/* LOST ITEM REPORT FORM */}
          {showLostForm && (
            <form onSubmit={handleSubmitLostItem} className="glass-card bg-dark p-3 border-card flex flex-col gap-2">
              <span className="text-2xs font-bold text-white flex items-center gap-1">
                <AlertCircle size={12} className="text-emerald" /> Log Lost Item Details
              </span>
              <div>
                <input 
                  type="text" 
                  className="form-control w-full text-2xs p-1"
                  placeholder="Describe your item (e.g. Black iPhone 13)"
                  value={lostDescription}
                  onChange={(e) => setLostDescription(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <select 
                    className="form-control w-full text-2xs p-1"
                    value={lostLocation}
                    onChange={(e) => setLostLocation(e.target.value)}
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
                  </select>
                </div>
                <div>
                  <input 
                    type="text" 
                    className="form-control w-full text-2xs p-1"
                    placeholder="Seat or Contact (Opt)"
                    value={lostContact}
                    onChange={(e) => setLostContact(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-emerald text-3xs py-1">
                Submit Report to Ops
              </button>
            </form>
          )}

          {/* ACCESSIBILITY ASSISTANCE FORM */}
          {showAccessForm && (
            <form onSubmit={handleSubmitAccessRequest} className="glass-card bg-dark p-3 border-card flex flex-col gap-2">
              <span className="text-2xs font-bold text-white flex items-center gap-1">
                <Accessibility size={12} className="text-emerald" /> Request Mobility Escort
              </span>
              <div className="grid grid-cols-2 gap-2 items-center">
                <div>
                  <label className="text-4xs text-muted block mb-0.5">YOUR LOCATION</label>
                  <select 
                    className="form-control w-full text-2xs p-1"
                    value={accessBlock}
                    onChange={(e) => setAccessBlock(e.target.value)}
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
                  </select>
                </div>
                <div>
                  <label className="text-4xs text-muted block mb-0.5">DETAILS</label>
                  <input 
                    type="text" 
                    className="form-control w-full text-2xs p-1"
                    placeholder="e.g. Wheelchair escort"
                    value={accessDetails}
                    onChange={(e) => setAccessDetails(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-emerald text-3xs py-1">
                Dispatch Steward
              </button>
            </form>
          )}

          {!showLostForm && !showAccessForm && (
            <div className="flex-1 flex items-center justify-center text-center text-muted text-xs border border-dashed border-card rounded p-6">
              Need assistance? Report lost items or request a mobility escort. Submitted requests sync instantly to the Operations command center.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

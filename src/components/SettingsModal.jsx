import React, { useState } from 'react';
import { Key, Save, AlertCircle, HelpCircle, Eye, EyeOff, Trash2 } from 'lucide-react';

export default function SettingsModal({ 
  isOpen, 
  onClose, 
  apiKey, 
  onSaveApiKey 
}) {
  const [keyInput, setKeyInput] = useState(apiKey || '');
  const [showKey, setShowKey] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onSaveApiKey(keyInput);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1200);
  };

  const handleClear = () => {
    setKeyInput('');
    onSaveApiKey('');
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 1000);
  };

  return (
    <div className="modal-overlay flex items-center justify-center" onClick={onClose}>
      <div className="modal-content glass-card p-6 w-96 relative border-cyan" onClick={(e) => e.stopPropagation()}>
        <h3 className="flex items-center gap-2 mb-4 text-white text-glow">
          <Key size={18} className="text-cyan animate-pulse" />
          AI Copilot API Settings
        </h3>

        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-300 flex items-center justify-between">
              <span>Gemini API Key</span>
              <a 
                href="https://aistudio.google.com/" 
                target="_blank" 
                rel="noreferrer" 
                className="text-4xs text-cyan flex items-center gap-0.5 hover:underline"
              >
                Get Key <HelpCircle size={8} />
              </a>
            </label>
            <div className="relative">
              <input 
                type={showKey ? 'text' : 'password'} 
                className="form-control w-full pr-16 text-xs" 
                placeholder="Paste Gemini AI API Key here..."
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
              />
              <div className="absolute right-2 top-1-5 flex gap-2">
                <button 
                  type="button" 
                  className="text-muted hover:text-white"
                  onClick={() => setShowKey(prev => !prev)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                {keyInput && (
                  <button 
                    type="button" 
                    className="text-rose hover:text-red-400"
                    onClick={handleClear}
                    style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="info-block bg-dark p-3 rounded border-card text-3xs text-muted flex gap-2">
            <AlertCircle size={14} className="text-cyan flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-white mb-0.5">Dual Mode Support:</p>
              <p className="mb-1">
                If saved, queries use the **actual Gemini Model** (Gemini 2.5 Flash) directly from your browser.
              </p>
              <p>
                If left empty, a **Local Mock Copilot** will process requests instantly using local rule logic.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-2">
            <button 
              type="button" 
              className="btn btn-secondary text-xs" 
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-cyan text-xs flex items-center gap-1"
            >
              <Save size={12} /> {saveSuccess ? 'Saved!' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

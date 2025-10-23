import React, { useState, useEffect } from 'react';
import { ColorSettings } from '../App';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  colors: ColorSettings;
  onColorChange: (newColors: ColorSettings) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose, colors, onColorChange }) => {
  const [isRendered, setIsRendered] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
    } else {
      const timer = setTimeout(() => {
        setIsRendered(false);
      }, 400); // Corresponds to animation duration
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isRendered) {
    return null;
  }

  const handleColorSettingChange = (key: keyof ColorSettings, value: string) => {
    onColorChange({ ...colors, [key]: value });
  };

  const settings = [
    { key: 'weekend', label: 'Weekend Day' },
    { key: 'holiday', label: 'Holiday' },
    { key: 'today', label: 'Today\'s Glow' },
    { key: 'selected', label: 'Selected Day' },
  ];

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      ></div>
      <div
        className={`fixed top-1/2 left-1/2 w-full max-w-sm bg-slate-900/80 backdrop-blur-xl border border-cyan-500/30 rounded-2xl shadow-2xl shadow-cyan-500/20 p-6 z-50 ${isOpen ? 'animate-slide-in' : 'animate-slide-out'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        <div className="flex justify-between items-center border-b border-cyan-500/20 pb-4 mb-6">
          <h2 id="settings-title" className="text-2xl font-bold text-cyan-200">Color Settings</h2>
          <button onClick={onClose} aria-label="Close settings" className="p-1 text-cyan-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="space-y-4">
          {settings.map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between">
              <label htmlFor={`${key}-color-picker`} className="text-cyan-300 text-lg">{label}</label>
              <div className="color-input-wrapper">
                <input
                  id={`${key}-color-picker`}
                  type="color"
                  value={colors[key as keyof ColorSettings]}
                  onChange={(e) => handleColorSettingChange(key as keyof ColorSettings, e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default SettingsPanel;
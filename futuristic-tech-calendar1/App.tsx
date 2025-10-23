
import React, { useState, useCallback, useEffect } from 'react';
import Clock from './components/Clock';
import Calendar from './components/Calendar';
import SettingsPanel from './components/SettingsPanel';
import { SettingsIcon } from './components/Icon';

export interface ColorSettings {
  weekend: string;
  holiday: string;
  today: string;
  selected: string;
}

const DEFAULT_COLORS: ColorSettings = {
  weekend: '#0ea5e9', // sky-500
  holiday: '#f472b6', // pink-400
  today: '#66fcf1',   // custom cyan-aqua
  selected: '#22d3ee', // cyan-400
};

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const [colors, setColors] = useState<ColorSettings>(DEFAULT_COLORS);

  useEffect(() => {
    try {
      const savedColors = localStorage.getItem('calendarColorSettings');
      if (savedColors) {
        setColors(JSON.parse(savedColors));
      }
    } catch (error) {
      console.error("Failed to load color settings from localStorage", error);
      setColors(DEFAULT_COLORS);
    }
  }, []);

  const handleColorChange = useCallback((newColors: ColorSettings) => {
    setColors(newColors);
    try {
      localStorage.setItem('calendarColorSettings', JSON.stringify(newColors));
    } catch (error) {
      console.error("Failed to save color settings to localStorage", error);
    }
  }, []);

  const handlePrevMonth = useCallback(() => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  }, []);

  const handleNextMonth = useCallback(() => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  }, []);

  const handleDateSelect = useCallback((date: Date) => {
    setSelectedDate(prevSelectedDate => {
      if (prevSelectedDate &&
        prevSelectedDate.getDate() === date.getDate() &&
        prevSelectedDate.getMonth() === date.getMonth() &&
        prevSelectedDate.getFullYear() === date.getFullYear()) {
        return null; // Deselect if the same date is clicked
      }
      return date; // Select the new date
    });
  }, []);

  const handleGoToToday = useCallback(() => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen text-cyan-300 p-4">
      <div className="w-full max-w-4xl mx-auto bg-slate-900/40 backdrop-blur-xl border rounded-2xl p-4 sm:p-6 lg:p-8 space-y-8 relative holographic-container">
        <button
          onClick={() => setSettingsOpen(true)}
          aria-label="Open color settings"
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-700/50 hover:bg-cyan-500/30 text-cyan-300 hover:text-cyan-100 transition-all duration-300 z-20"
        >
          <SettingsIcon className="w-6 h-6" />
        </button>
        <Clock />
        <Calendar 
          date={currentDate} 
          selectedDate={selectedDate}
          onPrevMonth={handlePrevMonth} 
          onNextMonth={handleNextMonth} 
          onDateSelect={handleDateSelect}
          onGoToToday={handleGoToToday}
          colors={colors}
        />
        <SettingsPanel
          isOpen={isSettingsOpen}
          onClose={() => setSettingsOpen(false)}
          colors={colors}
          onColorChange={handleColorChange}
        />
      </div>
    </div>
  );
};

export default App;

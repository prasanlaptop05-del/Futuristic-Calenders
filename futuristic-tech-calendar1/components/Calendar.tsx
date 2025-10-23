
import React, { useRef, useEffect, useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './Icon';
import { ColorSettings } from '../App';

interface CalendarProps {
  date: Date;
  selectedDate: Date | null;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onDateSelect: (date: Date) => void;
  onGoToToday: () => void;
  colors: ColorSettings;
}

// Updated holidays to be more descriptive
const HOLIDAYS: Record<string, string> = {
  '0-1': "New Year's Day",
  '11-25': 'Christmas Day',
};
const getHoliday = (date: Date): string | null => {
  return HOLIDAYS[`${date.getMonth()}-${date.getDate()}`] || null;
};

const hexToRgba = (hex: string, alpha: number): string => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};


const Calendar: React.FC<CalendarProps> = ({ date, selectedDate, onPrevMonth, onNextMonth, onDateSelect, onGoToToday, colors }) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const today = new Date();

  const isCurrentMonth = date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();

  const monthName = date.toLocaleString('default', { month: 'long' });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  const [popupStyle, setPopupStyle] = useState<React.CSSProperties>({});
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [popupContentDate, setPopupContentDate] = useState<Date | null>(selectedDate);

  const selectedDayRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const popupTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (selectedDate) {
      setPopupContentDate(selectedDate);
    }
  }, [selectedDate]);

  useEffect(() => {
    if (selectedDate === null) {
      setIsPopupVisible(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    if (selectedDayRef.current && containerRef.current && selectedDate) {
      const dayElement = selectedDayRef.current;
      const containerElement = containerRef.current;

      const dayRect = dayElement.getBoundingClientRect();
      const containerRect = containerElement.getBoundingClientRect();

      const top = dayRect.top - containerRect.top - dayRect.height - 10;
      const left = dayRect.left - containerRect.left + dayRect.width / 2;

      setPopupStyle({
        position: 'absolute',
        top: `${top}px`,
        left: `${left}px`,
        transform: 'translateX(-50%)',
        zIndex: 10,
      });
    }
  }, [selectedDate, date, popupContentDate]);
  
  useEffect(() => {
    return () => {
      if (popupTimerRef.current) {
        clearTimeout(popupTimerRef.current);
      }
    };
  }, []);

  const handleDateSelection = (dayDate: Date) => {
    const isCurrentlySelected = selectedDate &&
      dayDate.getDate() === selectedDate.getDate() &&
      dayDate.getMonth() === selectedDate.getMonth() &&
      dayDate.getFullYear() === selectedDate.getFullYear();

    onDateSelect(dayDate);

    if (isCurrentlySelected) {
      // We just deselected. Hide the popup.
      setIsPopupVisible(false);
      if (popupTimerRef.current) {
        clearTimeout(popupTimerRef.current);
      }
    } else {
      // We just selected a new date. Show the popup.
      setIsPopupVisible(true);
      if (popupTimerRef.current) {
        clearTimeout(popupTimerRef.current);
      }
      popupTimerRef.current = window.setTimeout(() => {
        setIsPopupVisible(false);
      }, 2000);
    }
  };
  
  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('[role="button"]') || popupRef.current?.contains(target)) {
      return;
    }
    setIsPopupVisible(false);
    if (popupTimerRef.current) {
      clearTimeout(popupTimerRef.current);
    }
  };


  const renderDays = () => {
    const days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="aspect-square"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dayDate = new Date(year, month, day);
      const dayOfWeek = dayDate.getDay();

      const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
      const isSelected = selectedDate &&
        day === selectedDate.getDate() &&
        month === selectedDate.getMonth() &&
        year === selectedDate.getFullYear();
      const weekend = dayOfWeek === 0 || dayOfWeek === 6;
      const holidayName = getHoliday(dayDate);

      let dayClasses = 'flex items-center justify-center aspect-square text-lg rounded-full transition-all duration-300 cursor-pointer relative overflow-hidden ';
      const dayStyles: React.CSSProperties = {};

      if (isSelected) {
        dayClasses += 'selected-day font-bold has-shimmer ';
        dayStyles['--selected-bg-color'] = hexToRgba(colors.selected, 0.3);
        dayStyles['--selected-border-color'] = colors.selected;
        dayStyles['--selected-text-color'] = '#ffffff';
        dayStyles['--selected-shadow-color'] = hexToRgba(colors.selected, 0.4);
      } else {
        dayClasses += 'border border-transparent text-cyan-300/80 holographic-hover ';
      }
      
      if (isToday) {
        dayClasses += 'animate-pulse-border-glow ';
        dayStyles['--today-glow-color'] = colors.today;
        dayStyles['--today-glow-color-80'] = hexToRgba(colors.today, 0.8);
        dayStyles['--today-glow-color-50'] = hexToRgba(colors.today, 0.5);
        dayStyles['--today-glow-color-30'] = hexToRgba(colors.today, 0.3);
        if (!isSelected) {
            dayClasses += 'text-cyan-100 font-bold ';
        }
      }

      if (!isSelected) {
        if (holidayName) {
          dayStyles.color = colors.holiday;
        } else if (weekend) {
          dayStyles.color = colors.weekend;
        }
      }

      days.push(
        <div 
          key={day} 
          ref={isSelected ? selectedDayRef : null}
          className={dayClasses.trim()}
          style={dayStyles}
          onClick={() => handleDateSelection(dayDate)}
          role="button"
          aria-pressed={isSelected}
          aria-label={`${monthName} ${day}, ${year}`}
        >
          {day}
        </div>
      );
    }
    return days;
  };
  
  const getDayDetails = (d: Date | null): string => {
    if (!d) return '';
    const holiday = getHoliday(d);
    if (holiday) return holiday;
    const dayOfWeek = d.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) return 'Weekend';
    return 'Weekday';
  };

  return (
    <div className="w-full relative" ref={containerRef} onClick={handleContainerClick}>
      {popupContentDate && (
        <div
          ref={popupRef}
          className={`bg-slate-800/80 backdrop-blur-md border border-cyan-500/30 rounded-lg p-3 text-center shadow-lg shadow-cyan-500/10 w-48 ${isPopupVisible ? 'animate-popup-enter' : 'animate-popup-exit'}`}
          style={{ ...popupStyle, pointerEvents: isPopupVisible ? 'auto' : 'none' }}
        >
          <p className="font-bold text-cyan-200 text-lg">
            {popupContentDate.toLocaleString('default', { month: 'long' })} {popupContentDate.getDate()}
          </p>
          <p className="text-cyan-400">
            {popupContentDate.toLocaleString('default', { weekday: 'long' })}
          </p>
          <p className="text-cyan-300/80 text-sm mt-1 font-semibold">
            {getDayDetails(popupContentDate)}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between mb-4 px-2">
        <h2 className="text-3xl md:text-4xl font-bold text-cyan-200 animate-pulse-glow">
          {monthName} <span className="text-cyan-400/60">{year}</span>
        </h2>
        <div className="flex items-center space-x-2">
           {!isCurrentMonth && (
            <button
              onClick={onGoToToday}
              className="px-4 py-1.5 text-sm bg-slate-700/50 hover:bg-cyan-500/30 text-cyan-300 hover:text-cyan-100 border border-cyan-500/30 hover:border-cyan-400/50 rounded-full transition-all duration-300"
              aria-label="Go to today's date"
            >
              Today
            </button>
          )}
          <button 
            onClick={onPrevMonth} 
            aria-label="Previous month"
            className="p-2 rounded-full bg-slate-700/50 hover:bg-cyan-500/30 text-cyan-300 hover:text-cyan-100 transition-all duration-300"
          >
            <ChevronLeftIcon className="w-6 h-6" />
          </button>
          <button 
            onClick={onNextMonth} 
            aria-label="Next month"
            className="p-2 rounded-full bg-slate-700/50 hover:bg-cyan-500/30 text-cyan-300 hover:text-cyan-100 transition-all duration-300"
          >
            <ChevronRightIcon className="w-6 h-6" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 md:gap-2">
        {daysOfWeek.map(day => (
          <div key={day} className="text-center font-semibold text-cyan-400/80 text-sm py-2" style={day === 'SUN' || day === 'SAT' ? {color: colors.weekend} : {}}>
            {day}
          </div>
        ))}
        {renderDays()}
      </div>
    </div>
  );
};

export default Calendar;

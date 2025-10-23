
import React, { useState, useEffect } from 'react';

const Clock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => {
      clearInterval(timerId);
    };
  }, []);

  const formattedTime = time.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  const formattedDate = time.toLocaleDateString([], {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).toUpperCase();

  return (
    <div className="text-center border-b-2 border-cyan-500/20 pb-6">
      <h1 className="text-6xl md:text-8xl font-black tracking-widest text-cyan-200 animate-pulse-glow">
        {formattedTime}
      </h1>
      <p className="text-lg md:text-xl text-cyan-400/80 tracking-wider mt-2">
        {formattedDate}
      </p>
    </div>
  );
};

export default Clock;
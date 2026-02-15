
import React from 'react';

interface GaugeProps {
  percentage: number;
}

const Gauge: React.FC<GaugeProps> = ({ percentage }) => {
  const radius = 70; // Slightly smaller radius to prevent clipping within the SVG box
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, percentage)) / 100) * circumference;
  
  const getColor = () => {
    if (percentage <= 10) return '#ef4444'; // Red
    if (percentage <= 25) return '#f59e0b'; // Amber
    return '#10b981'; // Green
  };

  return (
    <div className="relative flex items-center justify-center p-2">
      <svg className="w-56 h-56 transform -rotate-90 drop-shadow-2xl" viewBox="0 0 200 200">
        {/* Background Track */}
        <circle
          cx="100"
          cy="100"
          r={radius}
          stroke="currentColor"
          strokeWidth="14"
          fill="transparent"
          className="text-gray-800"
        />
        {/* Progress Circle */}
        <circle
          cx="100"
          cy="100"
          r={radius}
          stroke={getColor()}
          strokeWidth="14"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      {/* Center Label */}
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-5xl font-extrabold tracking-tight">{Math.round(percentage)}%</span>
        <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-gray-500 mt-1">Capacidade</span>
      </div>
    </div>
  );
};

export default Gauge;

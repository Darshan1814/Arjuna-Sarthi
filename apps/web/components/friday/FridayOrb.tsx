"use client"
import React, { useEffect, useState } from 'react';

interface FridayOrbProps {
  size?: 'small' | 'large';
}

export default function FridayOrb({ size = 'small' }: FridayOrbProps) {
  const [orbState, setOrbState] = useState<'idle' | 'awake' | 'thinking' | 'speaking' | 'alert'>('idle');

  // Orb size classes
  const sizeClasses = size === 'large' ? 'w-64 h-64' : 'w-16 h-16';

  // Dynamic classes based on state
  const stateClasses = {
    idle: 'border-orange-500 opacity-50 animate-[spin_10s_linear_infinite]',
    awake: 'border-teal-500 opacity-100 animate-[spin_3s_linear_infinite] shadow-[0_0_20px_theme("colors.teal.500")]',
    thinking: 'border-teal-300 opacity-80 animate-pulse',
    speaking: 'border-teal-400 opacity-100 animate-bounce',
    alert: 'border-red-500 opacity-100 animate-ping shadow-[0_0_30px_theme("colors.red.600")]'
  };

  return (
    <div className={`relative rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 ${sizeClasses}`}>
      {/* Outer Ring */}
      <div className={`absolute inset-0 rounded-full border-4 border-dashed transition-all duration-300 ${stateClasses[orbState]}`}></div>
      
      {/* Inner Core */}
      <div className={`absolute inset-4 rounded-full transition-all duration-300 ${
        orbState === 'alert' ? 'bg-red-500' : 'bg-teal-500'
      } opacity-20 blur-md`}></div>

      {/* Center dot */}
      <div className={`w-1/4 h-1/4 rounded-full transition-all duration-300 ${
        orbState === 'alert' ? 'bg-red-400' : 'bg-teal-400'
      }`}></div>
    </div>
  );
}

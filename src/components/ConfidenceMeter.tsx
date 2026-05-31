'use client';

import React, { useEffect, useState } from 'react';

interface ConfidenceMeterProps {
  value: number; // 0-100 percentage
}

export default function ConfidenceMeter({ value }: ConfidenceMeterProps) {
  const [animatedValue, setAnimatedValue] = useState(0);
  const radius = 60;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedValue / 100) * circumference;

  useEffect(() => {
    const duration = 1200; // 1.2 seconds
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out cubic progress
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      setAnimatedValue(Math.round(easeProgress * value));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [value]);

  const getGlowColor = () => {
    if (value >= 85) return 'shadow-emerald-500/20 text-emerald-400';
    if (value >= 60) return 'shadow-amber-500/20 text-amber-400';
    return 'shadow-rose-500/20 text-rose-400';
  };

  const getGradientId = () => {
    if (value >= 85) return 'emeraldGradient';
    if (value >= 60) return 'amberGradient';
    return 'roseGradient';
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-zinc-950/40 border border-zinc-900 rounded-2xl relative overflow-hidden backdrop-blur-md h-full">
      {/* Ambient background light glows */}
      <div className={`absolute h-40 w-40 rounded-full blur-[80px] opacity-10 pointer-events-none transition-all duration-1000 bg-current ${getGlowColor().split(' ')[1]}`} />

      <h4 className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest mb-6 font-sans">
        Confidence Rating
      </h4>

      <div className="relative flex items-center justify-center">
        <svg className="w-36 h-36 transform -rotate-90 animate-pulse-slow" viewBox="0 0 140 140">
          <defs>
            <linearGradient id="emeraldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="amberGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="roseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
          </defs>

          {/* Underlay track */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="transparent"
            stroke="#18181b"
            strokeWidth={strokeWidth}
          />

          {/* Progress trace */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="transparent"
            stroke={`url(#${getGradientId()})`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-300 ease-out"
            style={{
              filter: `drop-shadow(0 0 4px ${value >= 85 ? '#10b981' : value >= 60 ? '#f59e0b' : '#f43f5e'}80)`
            }}
          />
        </svg>

        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-3xl md:text-4xl font-extrabold tracking-tight text-zinc-100 font-mono">
            {animatedValue}<span className="text-lg md:text-xl font-semibold text-zinc-400">%</span>
          </span>
          <span className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${
            value >= 85 ? 'text-emerald-400' : value >= 60 ? 'text-amber-400' : 'text-rose-400'
          }`}>
            {value >= 85 ? 'HIGH' : value >= 60 ? 'STABLE' : 'MARGINAL'}
          </span>
        </div>
      </div>

      <p className="text-zinc-500 text-[10px] text-center mt-6 max-w-[200px] leading-relaxed font-sans font-light">
        Probability evaluation index based on sequential visual evidence match.
      </p>
    </div>
  );
}

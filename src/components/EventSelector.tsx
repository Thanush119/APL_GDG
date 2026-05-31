'use client';

import React from 'react';
import { Waves, Target, ShieldAlert, Timer, Shield } from 'lucide-react';
import { DecisionType } from '../types/analysis';

interface EventSelectorProps {
  selectedEvent: DecisionType | null;
  onEventSelect: (event: DecisionType) => void;
}

interface EventOption {
  id: DecisionType;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  bgGlowClass: string;
}

export default function EventSelector({ selectedEvent, onEventSelect }: EventSelectorProps) {
  const events: EventOption[] = [
    {
      id: 'edge',
      title: 'Edge Detection',
      subtitle: 'Ultra-Edge / Snicko',
      description: 'Analyze bat-ball gap and micro-sound signatures for faint edges.',
      icon: Waves,
      colorClass: 'text-sky-400 border-sky-500/20 hover:border-sky-500/50',
      bgGlowClass: 'group-hover:shadow-[0_0_20px_rgba(56,189,248,0.15)] shadow-sky-500/20'
    },
    {
      id: 'boundary',
      title: 'Boundary Check',
      subtitle: 'Rope / Contact Scan',
      description: 'Determine if the ball touched or crossed the boundary cushion.',
      icon: Target,
      colorClass: 'text-rose-400 border-rose-500/20 hover:border-rose-500/50',
      bgGlowClass: 'group-hover:shadow-[0_0_20px_rgba(251,113,133,0.15)] shadow-rose-500/20'
    },
    {
      id: 'noball',
      title: 'No Ball Check',
      subtitle: 'Crease Line Tracking',
      description: "Evaluate if the bowler's front foot overstepped the popping crease.",
      icon: ShieldAlert,
      colorClass: 'text-amber-400 border-amber-500/20 hover:border-amber-500/50',
      bgGlowClass: 'group-hover:shadow-[0_0_20px_rgba(251,191,36,0.15)] shadow-amber-500/20'
    },
    {
      id: 'runout',
      title: 'Run Out Check',
      subtitle: 'Wicket Crease Sync',
      description: 'Sync frame-by-frame bat crossing the crease with bails breaking.',
      icon: Timer,
      colorClass: 'text-violet-400 border-violet-500/20 hover:border-violet-500/50',
      bgGlowClass: 'group-hover:shadow-[0_0_20px_rgba(167,139,250,0.15)] shadow-violet-500/20'
    },
    {
      id: 'lbw',
      title: 'LBW Decision',
      subtitle: 'Leg Before Wicket',
      description: 'Track ball trajectory path pitching, pad impact point, and stump hitting projections.',
      icon: Shield,
      colorClass: 'text-emerald-400 border-emerald-500/20 hover:border-emerald-500/50',
      bgGlowClass: 'group-hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] shadow-emerald-500/20'
    }
  ];

  return (
    <div className="w-full">
      <div className="text-zinc-500 text-xs font-semibold tracking-wider uppercase mb-4 text-left font-sans">
        Select Umpiring Event Check
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {events.map((event) => {
          const Icon = event.icon;
          const isSelected = selectedEvent === event.id;
          
          return (
            <button
              key={event.id}
              type="button"
              onClick={() => onEventSelect(event.id)}
              className={`group flex flex-col items-start text-left p-5 rounded-2xl border transition-all duration-300 backdrop-blur-md relative overflow-hidden
                ${isSelected 
                  ? 'bg-zinc-900/50 border-emerald-500/60 shadow-[0_0_20px_rgba(16,185,129,0.08)] scale-[1.02]'
                  : 'bg-zinc-950/20 border-zinc-800/80 hover:bg-zinc-900/30'
                }
              `}
            >
              {/* Ambient neon pulse on selected event card */}
              {isSelected && (
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 via-transparent to-transparent pointer-events-none" />
              )}

              {/* Icon Container */}
              <div className={`p-3 rounded-xl mb-4 transition-all duration-300 ring-1 ring-zinc-800
                ${isSelected 
                  ? 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                  : `bg-zinc-950/80 ${event.colorClass.split(' ')[0]} group-hover:scale-110`
                }
              `}>
                <Icon className="h-6 w-6" />
              </div>

              {/* Metadata Subtitle */}
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1 font-sans">
                {event.subtitle}
              </div>
              
              {/* Event Title */}
              <h3 className="text-zinc-100 font-bold tracking-tight text-base mb-2 font-sans">
                {event.title}
              </h3>
              
              {/* Description */}
              <p className="text-zinc-400 text-xs leading-relaxed font-sans font-light">
                {event.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

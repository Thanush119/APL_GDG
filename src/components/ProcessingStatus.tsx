'use client';

import React from 'react';
import { CheckCircle2, Loader2, Circle, AlertCircle } from 'lucide-react';

export type ProcessingStageType = 'idle' | 'uploading' | 'extracting' | 'analyzing' | 'complete' | 'error';

interface ProcessingStatusProps {
  status: ProcessingStageType;
  error?: string | null;
}

interface StageConfig {
  label: string;
  description: string;
  stageKey: ProcessingStageType;
}

export default function ProcessingStatus({ status, error }: ProcessingStatusProps) {
  const stages: StageConfig[] = [
    {
      label: 'Upload Complete',
      description: 'Cricket footage successfully saved to umpire temp database.',
      stageKey: 'uploading'
    },
    {
      label: 'Frames Extracted',
      description: 'FFmpeg running at 4 FPS to isolate frame-by-frame actions.',
      stageKey: 'extracting'
    },
    {
      label: 'Gemini Analysis Running',
      description: 'Feeding sequential vision snapshots to Gemini 2.5 Flash.',
      stageKey: 'analyzing'
    },
    {
      label: 'Decision Generated',
      description: 'Decision rendered and evidence scorecard logged.',
      stageKey: 'complete'
    }
  ];

  // Helper to determine the state of each item
  const getStageState = (stageKey: ProcessingStageType) => {
    if (status === 'error') {
      return 'error';
    }

    const statusOrder: ProcessingStageType[] = ['idle', 'uploading', 'extracting', 'analyzing', 'complete'];
    const currentIndex = statusOrder.indexOf(status);
    const itemIndex = statusOrder.indexOf(stageKey);

    if (status === 'complete') {
      return 'completed';
    }

    if (currentIndex === itemIndex) {
      return 'active';
    } else if (currentIndex > itemIndex) {
      return 'completed';
    } else {
      return 'pending';
    }
  };

  return (
    <div className="w-full p-6 md:p-8 bg-zinc-900/30 border border-zinc-800/80 rounded-2xl backdrop-blur-md relative overflow-hidden animate-fade-in">
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-transparent to-transparent pointer-events-none" />

      <h3 className="text-zinc-200 font-bold text-lg mb-6 flex items-center gap-2 font-sans border-b border-zinc-800 pb-3">
        {status === 'complete' ? (
          <span className="text-emerald-400">Analysis Concluded</span>
        ) : status === 'error' ? (
          <span className="text-red-400">Analysis Aborted</span>
        ) : (
          <span className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 text-emerald-400 animate-spin" />
            Decision Engine Running
          </span>
        )}
      </h3>

      <div className="flex flex-col gap-6 relative pl-6 border-l border-zinc-800/80 ml-3">
        {stages.map((stage) => {
          const state = getStageState(stage.stageKey);
          
          let icon = <Circle className="h-5 w-5 text-zinc-700 bg-zinc-950 rounded-full" />;
          let textClass = 'text-zinc-500';
          let borderGlow = 'transition-all duration-300';

          if (state === 'completed') {
            icon = <CheckCircle2 className="h-5 w-5 text-emerald-400 bg-zinc-950 rounded-full" />;
            textClass = 'text-zinc-200 font-medium';
          } else if (state === 'active') {
            icon = <Loader2 className="h-5 w-5 text-emerald-400 bg-zinc-950 rounded-full animate-spin" />;
            textClass = 'text-emerald-400 font-bold';
            borderGlow = 'ring-1 ring-emerald-500/20 rounded-xl bg-emerald-500/5 p-3 -mx-3 shadow-[0_0_15px_rgba(16,185,129,0.05)]';
          } else if (state === 'error' && status === 'error') {
            icon = <AlertCircle className="h-5 w-5 text-red-500 bg-zinc-950 rounded-full" />;
            textClass = 'text-zinc-600';
          }

          return (
            <div
              key={stage.stageKey}
              className={`flex items-start gap-4 relative ${borderGlow}`}
            >
              {/* Bullet node */}
              <div className="absolute -left-[35px] top-0.5 bg-zinc-950 rounded-full p-0.5 z-10">
                {icon}
              </div>

              <div className="flex-1">
                <h4 className={`text-sm tracking-wide font-sans ${textClass}`}>
                  {stage.label}
                </h4>
                <p className="text-zinc-400 text-xs mt-1 font-light leading-relaxed font-sans">
                  {stage.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {status === 'error' && error && (
        <div className="mt-6 p-4 bg-red-950/20 border border-red-500/30 rounded-xl flex items-start gap-3 text-red-400 animate-shake">
          <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5 text-red-400" />
          <div>
            <h5 className="font-bold text-xs uppercase tracking-wider font-sans mb-1">Fatal Exception Logged</h5>
            <p className="text-xs font-sans leading-relaxed font-light">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}

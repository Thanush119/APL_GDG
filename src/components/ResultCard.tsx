'use client';

import React, { useState, useEffect } from 'react';
import { Award, ShieldCheck, Info, FileText, ChevronRight, Maximize2 } from 'lucide-react';
import { AnalysisResult } from '../types/analysis';
import ConfidenceMeter from './ConfidenceMeter';
import confetti from 'canvas-confetti';

interface ResultCardProps {
  result: AnalysisResult;
  frames?: string[]; // Array of base64 frame data URLs
}

export default function ResultCard({ result, frames }: ResultCardProps) {
  const [selectedFrame, setSelectedFrame] = useState<string | null>(null);

  // Trigger celebration on successful or exciting cricket umpire decisions!
  useEffect(() => {
    const decisionUpper = result.decision.toUpperCase();
    const triggerConfetti = 
      decisionUpper.includes('FOUR') || 
      decisionUpper.includes('SIX') || 
      decisionUpper.includes('NOT OUT') ||
      decisionUpper.includes('LEGAL DELIVERY');

    if (triggerConfetti) {
      const duration = 2 * 1000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 2,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#10b981', '#34d399', '#059669']
        });
        confetti({
          particleCount: 2,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#10b981', '#34d399', '#059669']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      
      frame();
    }
  }, [result]);

  const getDecisionStyles = () => {
    const decision = result.decision.toUpperCase();
    
    // Boundary check hits
    if (decision === 'FOUR' || decision === 'SIX') {
      return {
        bg: 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400',
        glow: 'shadow-[0_0_20px_rgba(16,185,129,0.15)]',
        label: 'Boundary Confirmed'
      };
    }
    // Crease violations / Out decisions
    if (
      decision === 'RUN OUT' || 
      decision === 'EDGE DETECTED' || 
      decision === 'NO BALL' || 
      (decision.includes('OUT') && !decision.includes('NOT OUT'))
    ) {
      return {
        bg: 'bg-rose-950/20 border-rose-500/30 text-rose-400',
        glow: 'shadow-[0_0_20px_rgba(244,63,94,0.15)]',
        label: 'Decision Logged'
      };
    }
    // Safe / Not out decisions
    return {
      bg: 'bg-sky-950/20 border-sky-500/30 text-sky-400',
      glow: 'shadow-[0_0_20px_rgba(56,189,248,0.15)]',
      label: 'Decision Logged'
    };
  };

  const decisionStyle = getDecisionStyles();

  return (
    <div className="w-full flex flex-col gap-6 animate-scale-up">
      {/* 2-Column layout for main result and confidence gauge */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Decision Box */}
        <div className={`md:col-span-2 p-6 md:p-8 bg-zinc-900/30 border rounded-2xl flex flex-col justify-between backdrop-blur-md relative overflow-hidden ${decisionStyle.bg} ${decisionStyle.glow}`}>
          
          <div className="absolute inset-0 bg-gradient-to-r from-white/[0.01] via-transparent to-transparent pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-4 border-b border-zinc-800/80 pb-3">
              <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 font-sans flex items-center gap-1.5">
                <Award className="h-4 w-4 text-zinc-400" />
                {decisionStyle.label}
              </span>
              <span className="px-2 py-0.5 rounded bg-zinc-900 text-[10px] text-zinc-400 border border-zinc-800 font-mono">
                OFFICIAL THIRDUMP CONTEXT
              </span>
            </div>

            <div className="flex flex-col gap-1 my-6">
              <span className="text-zinc-500 text-xs font-semibold uppercase tracking-wider font-sans">
                Official Ruling
              </span>
              <h2 className="text-4xl md:text-5xl font-black tracking-tight font-sans text-white">
                {result.decision}
              </h2>
            </div>

            <div className="mt-6">
              <h4 className="text-xs uppercase font-bold tracking-wider text-zinc-400 mb-2 font-sans flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5" />
                Umpire Reasoning
              </h4>
              <p className="text-zinc-300 text-sm leading-relaxed font-sans font-light bg-zinc-950/40 p-4 border border-zinc-900 rounded-xl">
                {result.reasoning}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-zinc-800/80 text-[11px] text-zinc-500 font-sans flex items-center justify-between">
            <span>Pre-Crime Umpire Engine v1.0.0</span>
            <span>Decision locked • Certified safe</span>
          </div>
        </div>

        {/* Right 1 Col: Circular gauge */}
        <div className="h-full">
          <ConfidenceMeter value={result.confidence} />
        </div>
      </div>

      {/* Underneath: Evidence Points & Keyframes Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Evidence List */}
        <div className="p-6 bg-zinc-900/30 border border-zinc-800/80 rounded-2xl backdrop-blur-md flex flex-col justify-between">
          <div>
            <h3 className="text-zinc-200 font-bold text-lg mb-4 flex items-center gap-2 font-sans border-b border-zinc-800 pb-3">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              Visual Evidence Points
            </h3>

            <div className="flex flex-col gap-3.5 mt-4">
              {result.evidence.map((point, index) => (
                <div key={index} className="flex items-start gap-3 animate-fade-in">
                  <div className="p-1 rounded-full bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20 mt-0.5">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-zinc-300 text-sm font-sans font-light leading-relaxed">
                    {point}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-zinc-950/60 border border-zinc-900 text-[11px] text-zinc-500 leading-relaxed font-sans font-light flex items-start gap-2">
            <Info className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
            <span>
              Decision points are compiled strictly from temporal evidence sequences. Our Pre-Crime analysis holds Gemini vision evaluation against international MCC Laws of Cricket rules.
            </span>
          </div>
        </div>

        {/* Keyframes gallery */}
        <div className="p-6 bg-zinc-900/30 border border-zinc-800/80 rounded-2xl backdrop-blur-md">
          <h3 className="text-zinc-200 font-bold text-lg mb-4 flex items-center gap-2 font-sans border-b border-zinc-800 pb-3">
            <FileText className="h-5 w-5 text-emerald-400" />
            Extracted Keyframes Used
          </h3>

          {frames && frames.length > 0 ? (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-5 gap-2 mt-4">
                {frames.map((frame, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedFrame(frame)}
                    className="relative aspect-video rounded-lg overflow-hidden border border-zinc-800 hover:border-emerald-500 transition-all duration-200 group active:scale-95"
                  >
                    <img
                      src={frame}
                      alt={`Keyframe ${index + 1}`}
                      className="w-full h-full object-cover group-hover:scale-110 transition-all duration-300"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Maximize2 className="h-3 w-3 text-white" />
                    </div>
                    <span className="absolute bottom-1 right-1 px-1 bg-black/75 rounded text-[8px] text-zinc-400 font-mono">
                      F{index + 1}
                    </span>
                  </button>
                ))}
              </div>

              {/* Large Frame Preview Container */}
              <div className="relative aspect-video bg-zinc-950 rounded-xl overflow-hidden border border-zinc-900 flex items-center justify-center mt-2 group">
                <img
                  src={selectedFrame || frames[0]}
                  alt="Keyframe Preview"
                  className="w-full h-full object-contain"
                />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 border border-zinc-800 text-[10px] text-zinc-400 font-mono">
                  {selectedFrame ? 'Selected Snapshot' : 'Initial Footage Frame (F1)'}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center py-12 text-zinc-500 text-sm">
              No keyframes returned from video analysis sequence.
            </div>
          )}
        </div>
      </div>

      {/* Expanded frame modal (overlay) */}
      {selectedFrame && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8 cursor-pointer animate-fade-in"
          onClick={() => setSelectedFrame(null)}
        >
          <div className="relative max-w-4xl max-h-[85vh] aspect-video bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
            <img src={selectedFrame} alt="Expanded Keyframe" className="w-full h-full object-contain" />
            <button
              onClick={() => setSelectedFrame(null)}
              className="absolute top-4 right-4 px-4 py-2 rounded-xl bg-black/80 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white transition-all text-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { Play, RotateCcw, ShieldCheck, Cpu } from 'lucide-react';
import UploadZone from '@/components/UploadZone';
import EventSelector from '@/components/EventSelector';
import VideoPreview from '@/components/VideoPreview';
import ProcessingStatus, { ProcessingStageType } from '@/components/ProcessingStatus';
import ResultCard from '@/components/ResultCard';
import { DecisionType, AnalysisResult } from '@/types/analysis';

export default function Dashboard() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<DecisionType | null>(null);
  const [status, setStatus] = useState<ProcessingStageType>('idle');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [frames, setFrames] = useState<string[]>([]);

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file);
    setStatus('idle');
    setError(null);
    setResult(null);
    setFrames([]);
  };

  const handleEventSelect = (event: DecisionType) => {
    setSelectedEvent(event);
    setStatus('idle');
    setError(null);
    setResult(null);
    setFrames([]);
  };

  const runAnalysis = async () => {
    if (!selectedFile || !selectedEvent) return;

    setStatus('uploading');
    setError(null);
    setResult(null);
    setFrames([]);

    try {
      const formData = new FormData();
      formData.append('video', selectedFile);
      
      const eventMapping: Record<DecisionType, string> = {
        edge: 'Edge Detection',
        boundary: 'Boundary Check',
        noball: 'No Ball Check',
        runout: 'Run Out Check',
        lbw: 'LBW Check'
      };
      
      formData.append('eventType', eventMapping[selectedEvent]);

      // Phase 2: Frame extraction triggers soon after network transfer starts
      const extractionTimer = setTimeout(() => {
        setStatus(prev => prev === 'uploading' ? 'extracting' : prev);
      }, 1500);

      // Phase 3: Gemini Analysis starts shortly after frame isolation
      const analysisTimer = setTimeout(() => {
        setStatus(prev => prev === 'extracting' ? 'analyzing' : prev);
      }, 4500);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      // Clear timers since the actual network finished
      clearTimeout(extractionTimer);
      clearTimeout(analysisTimer);

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Umpire analysis engine returned an error.');
      }

      setResult(data.result);
      setFrames(data.frames || []);
      setStatus('complete');
    } catch (err) {
      console.error('[Dashboard] Run error:', err);
      setError((err as Error).message);
      setStatus('error');
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setSelectedEvent(null);
    setStatus('idle');
    setError(null);
    setResult(null);
    setFrames([]);
  };

  return (
    <main className="min-h-screen py-10 px-4 md:px-8 max-w-7xl mx-auto flex flex-col gap-10">
      
      {/* Header Area */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-zinc-900/60 animate-fade-in">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.15)] flex items-center justify-center animate-pulse">
            <Cpu className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
              PRE-CRIME UMPIRE
            </h1>
            <p className="text-zinc-500 text-xs md:text-sm font-light tracking-wide uppercase mt-1">
              Gemini Vision Cricket Decision Analysis Platform
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-400 font-mono">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            DECISION ENGINE ACTIVE
          </div>
        </div>
      </header>

      {/* Main Grid content */}
      <div className="grid grid-cols-1 gap-8 animate-scale-up">
        
        {/* Step 1: Event Selector */}
        <section className="bg-zinc-900/10 p-1 rounded-3xl">
          <EventSelector selectedEvent={selectedEvent} onEventSelect={handleEventSelect} />
        </section>

        {/* Step 2: Upload Zone or Source preview */}
        <section className="flex flex-col gap-6">
          {!selectedFile ? (
            <UploadZone onFileSelect={handleFileSelect} selectedFile={selectedFile} />
          ) : (
            <VideoPreview file={selectedFile} />
          )}
        </section>

        {/* Run CTA (only if file & event are selected, and not running/complete) */}
        {selectedFile && selectedEvent && status === 'idle' && (
          <div className="w-full flex items-center justify-center py-4 animate-fade-in">
            <button
              onClick={runAnalysis}
              className="group flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-black font-extrabold text-lg transition-all duration-300 shadow-[0_0_30px_rgba(16,185,129,0.15)] hover:shadow-[0_0_35px_rgba(16,185,129,0.3)] scale-100 hover:scale-[1.03] active:scale-[0.98] font-sans"
            >
              <Play className="h-5 w-5 fill-black" />
              INITIATE DECISION ENGINE
            </button>
          </div>
        )}

        {/* Status indicator during execution */}
        {status !== 'idle' && status !== 'complete' && (
          <section className="max-w-2xl mx-auto w-full">
            <ProcessingStatus status={status} error={error} />
          </section>
        )}

        {/* Final Results Dashboard */}
        {status === 'complete' && result && (
          <section className="flex flex-col gap-6">
            <ResultCard result={result} frames={frames} />
            
            {/* Analyze another button */}
            <div className="flex items-center justify-center py-6 border-t border-zinc-900 mt-6">
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition-all text-sm font-semibold shadow-inner"
              >
                <RotateCcw className="h-4 w-4" />
                Analyze Another Footage
              </button>
            </div>
          </section>
        )}

        {/* Reset button shown under error */}
        {status === 'error' && (
          <div className="flex items-center justify-center py-4">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition-all text-sm font-semibold"
            >
              <RotateCcw className="h-4 w-4" />
              Reset & Try Again
            </button>
          </div>
        )}

      </div>
    </main>
  );
}

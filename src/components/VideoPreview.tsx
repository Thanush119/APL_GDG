'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Clock, Monitor, Film } from 'lucide-react';

interface VideoPreviewProps {
  file: File;
}

export default function VideoPreview({ file }: VideoPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [metadata, setMetadata] = useState<{
    duration: string;
    resolution: string;
    format: string;
  } | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setVideoUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const dur = videoRef.current.duration;
      const formattedDuration = dur ? `${dur.toFixed(2)} seconds` : 'Unknown';
      const resolution = `${videoRef.current.videoWidth} x ${videoRef.current.videoHeight}`;
      const format = file.name.split('.').pop()?.toUpperCase() || 'Unknown';
      
      setMetadata({
        duration: formattedDuration,
        resolution,
        format
      });
    }
  };

  return (
    <div className="w-full flex flex-col gap-4 animate-fade-in">
      <div className="text-zinc-500 text-xs font-semibold tracking-wider uppercase mb-1 text-left font-sans">
        Video Footage Source
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Player */}
        <div className="lg:col-span-2 relative aspect-video bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl shadow-black/60 group">
          {videoUrl && (
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              onLoadedMetadata={handleLoadedMetadata}
              className="w-full h-full object-contain"
            />
          )}
        </div>

        {/* Right 1 Col: Metadata & Info */}
        <div className="flex flex-col justify-between p-6 bg-zinc-900/30 border border-zinc-800/85 rounded-2xl backdrop-blur-md">
          <div>
            <h3 className="text-zinc-200 font-bold text-lg mb-4 flex items-center gap-2 font-sans border-b border-zinc-800 pb-3">
              <Film className="h-5 w-5 text-emerald-400" />
              Footage Diagnostics
            </h3>

            {metadata ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-zinc-500 font-sans">Duration</div>
                    <div className="text-zinc-200 text-sm font-bold font-mono">{metadata.duration}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400">
                    <Monitor className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-zinc-500 font-sans">Resolution</div>
                    <div className="text-zinc-200 text-sm font-bold font-mono">{metadata.resolution}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400">
                    <Film className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-zinc-500 font-sans">Container Format</div>
                    <div className="text-zinc-200 text-sm font-bold font-mono">{metadata.format}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-zinc-500 text-sm py-4 animate-pulse">Reading video stream diagnostics...</div>
            )}
          </div>

          <div className="mt-6 p-4 rounded-xl bg-zinc-950/60 border border-zinc-900 text-[11px] text-zinc-400 leading-relaxed font-sans font-light">
            <span className="text-emerald-400 font-semibold uppercase">Decision Notice:</span> Frame extraction takes samples at <span className="text-emerald-400 font-medium">4 frames/sec</span> and samples 5 distributed snapshots representing key moments for Gemini Vision check.
          </div>
        </div>
      </div>
    </div>
  );
}

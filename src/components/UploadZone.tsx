'use client';

import React, { useState, useRef } from 'react';
import { Upload, FileVideo, AlertCircle, X } from 'lucide-react';

interface UploadZoneProps {
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
}

export default function UploadZone({ onFileSelect, selectedFile }: UploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const validateAndSelectFile = (file: File) => {
    setError(null);
    const allowedExtensions = ['mp4', 'mov', 'avi'];
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (!extension || !allowedExtensions.includes(extension)) {
      setError("Unsupported file format. Please upload an MP4, MOV, or AVI cricket clip.");
      onFileSelect(null);
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setError("File is too large. Limit is 25MB for hackathon performance.");
      onFileSelect(null);
      return;
    }

    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSelectFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSelectFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept=".mp4,.mov,.avi,video/mp4,video/quicktime,video/x-msvideo"
        className="hidden"
        onChange={handleFileChange}
      />

      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={selectedFile ? undefined : triggerFileInput}
        className={`relative w-full rounded-2xl border-2 border-dashed p-8 md:p-12 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center text-center backdrop-blur-md
          ${isDragActive
            ? 'border-emerald-400 bg-emerald-950/20 shadow-[0_0_20px_rgba(52,211,153,0.15)] scale-[1.01]'
            : selectedFile
              ? 'border-zinc-700 bg-zinc-900/40 cursor-default'
              : 'border-zinc-800 bg-zinc-950/20 hover:border-zinc-700 hover:bg-zinc-900/20 hover:shadow-[0_0_15px_rgba(255,255,255,0.02)]'
          }
        `}
      >
        {selectedFile ? (
          <div className="w-full max-w-md flex flex-col items-center animate-fade-in">
            <div className="p-4 rounded-full bg-emerald-500/10 text-emerald-400 mb-4 ring-1 ring-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
              <FileVideo className="h-10 w-10 animate-pulse" />
            </div>
            
            <h4 className="text-zinc-100 font-semibold mb-1 truncate max-w-xs md:max-w-md text-lg">
              {selectedFile.name}
            </h4>
            <p className="text-zinc-400 text-sm mb-4">
              {formatSize(selectedFile.size)} • {selectedFile.type.split('/')[1]?.toUpperCase() || 'VIDEO'}
            </p>

            <button
              onClick={removeFile}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-800/80 hover:bg-red-950/30 border border-zinc-700 hover:border-red-500/30 text-zinc-300 hover:text-red-400 transition-all duration-200 text-sm font-medium shadow-sm hover:shadow-[0_0_10px_rgba(239,68,68,0.1)] font-sans"
            >
              <X className="h-4 w-4" />
              Remove Video
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="p-4 rounded-full bg-zinc-900/80 border border-zinc-800 text-zinc-400 mb-4 shadow-inner">
              <Upload className="h-8 w-8 text-zinc-300" />
            </div>

            <h3 className="text-zinc-100 font-semibold text-lg mb-2 tracking-wide font-sans">
              Drag & Drop Cricket Clip
            </h3>
            <p className="text-zinc-400 text-sm mb-6 max-w-xs">
              Supports <span className="text-emerald-400 font-medium">MP4</span>, <span className="text-emerald-400 font-medium">MOV</span>, or <span className="text-emerald-400 font-medium">AVI</span> formats (Max 25MB)
            </p>

            <button
              type="button"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium text-sm transition-all duration-300 shadow-md shadow-emerald-950/50 hover:shadow-[0_0_15px_rgba(52,211,153,0.3)] ring-1 ring-emerald-500/30 font-sans"
            >
              Browse Files
            </button>
          </div>
        )}

        {error && (
          <div className="absolute -bottom-16 left-0 right-0 flex items-center justify-center gap-2 p-3 bg-red-950/20 border border-red-500/20 rounded-xl text-red-400 text-sm">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
}

import { Lock, Unlock, Maximize2, Minimize2, Minus, Plus, RotateCcw } from 'lucide-react';

interface TopHeaderProps {
  isLocked: boolean;
  onToggleLock: () => void;
  zoomScale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function TopHeader({
  isLocked,
  onToggleLock,
  zoomScale,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  isFullscreen,
  onToggleFullscreen,
}: TopHeaderProps) {
  return (
    <header className="bg-[#1E2F26] text-[#FAF9F6] px-4 lg:px-6 py-3 border-b border-[#2B4034] flex flex-wrap items-center justify-between gap-3 shrink-0">
      {/* Left: Title, LIVE EXCEL badge & subtitle */}
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-[16px] sm:text-[18px] font-semibold tracking-tight text-[#FAF9F6]">
            Mobility Operations &amp; Sales Analysis
          </h1>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EAD8B1] text-[#2C2416] text-[10px] font-bold tracking-wider uppercase shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2D5A47] animate-pulse" />
            LIVE EXCEL
          </span>
        </div>
        <p className="text-[12px] text-[#A7B8AE] tracking-wide">
          Interactive Mode Active • Slicers &amp; Sheets Enabled
        </p>
      </div>

      {/* Right: Refined translucent pill controls */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Lock Interaction Toggle */}
        <button
          type="button"
          onClick={onToggleLock}
          title={
            isLocked
              ? 'Unlock dashboard slicers and interactions'
              : 'Lock dashboard slicers to prevent accidental edits'
          }
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer border ${
            isLocked
              ? 'bg-[#EAD8B1]/20 border-[#EAD8B1]/50 text-[#EAD8B1]'
              : 'bg-white/[0.08] border-white/[0.15] text-[#FAF9F6] hover:bg-white/[0.14]'
          }`}
        >
          {isLocked ? (
            <Lock className="w-3.5 h-3.5" strokeWidth={1.75} />
          ) : (
            <Unlock className="w-3.5 h-3.5" strokeWidth={1.75} />
          )}
          <span>{isLocked ? 'Locked' : 'Lock Interaction'}</span>
        </button>

        {/* Scale: - 100% + Reset */}
        <div className="inline-flex items-center bg-white/[0.08] border border-white/[0.15] rounded-full px-2 py-1 text-[12px] text-[#FAF9F6]">
          <span className="text-[#A7B8AE] mr-1.5 pl-1 hidden sm:inline">Scale:</span>
          <button
            type="button"
            onClick={onZoomOut}
            disabled={zoomScale <= 80}
            aria-label="Zoom out"
            className="p-1 rounded-full hover:bg-white/10 disabled:opacity-40 cursor-pointer transition-colors"
          >
            <Minus className="w-3 h-3" strokeWidth={2} />
          </button>
          <span className="font-mono-num px-2 min-w-[44px] text-center font-medium">
            {zoomScale}%
          </span>
          <button
            type="button"
            onClick={onZoomIn}
            disabled={zoomScale >= 120}
            aria-label="Zoom in"
            className="p-1 rounded-full hover:bg-white/10 disabled:opacity-40 cursor-pointer transition-colors"
          >
            <Plus className="w-3 h-3" strokeWidth={2} />
          </button>
          <div className="w-px h-3.5 bg-white/15 mx-1" />
          <button
            type="button"
            onClick={onZoomReset}
            title="Reset zoom to 100%"
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full hover:bg-white/10 text-[#A7B8AE] hover:text-[#FAF9F6] cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3 h-3" strokeWidth={1.75} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>

        {/* Full Screen Toggle */}
        <button
          type="button"
          onClick={onToggleFullscreen}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.08] border border-white/[0.15] text-[#FAF9F6] hover:bg-white/[0.14] text-[12px] font-medium transition-all cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
          )}
          <span className="hidden sm:inline">
            {isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
          </span>
        </button>
      </div>
    </header>
  );
}

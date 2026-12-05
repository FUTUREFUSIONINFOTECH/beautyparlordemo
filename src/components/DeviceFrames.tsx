
import React from 'react';
import {
  Battery,
  Lock,
  RotateCw,
  Signal,
  Wifi,
} from 'lucide-react';

interface MobilePhoneFrameProps {
  title: string;
  children: React.ReactNode;
}

export function MobilePhoneFrame({
  title,
  children,
}: MobilePhoneFrameProps) {
  return (
    <div className="w-full flex justify-center items-center py-4 px-2">
      <div
        className="
          relative w-full max-w-[330px]
          h-[850px] max-h-[calc(100dvh-80px)]
          min-h-[650px]
          bg-[#151413] rounded-[42px] p-[7px]
          border border-[#45413D]
          shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)]
          flex flex-col shrink-0
        "
        aria-label={`${title} Android Mobile Frame`}
      >
        {/* Power Button */}
        <div
          className="hidden sm:block absolute -right-[4px] top-28 w-[3px] h-16 bg-[#625C55] rounded-r-md"
          aria-hidden="true"
        />

        {/* Volume Button */}
        <div
          className="hidden sm:block absolute -left-[4px] top-32 w-[3px] h-12 bg-[#625C55] rounded-l-md"
          aria-hidden="true"
        />

        {/* Phone Screen */}
        <div className="relative flex-1 min-h-0 min-w-0 bg-[#FAF8F6] rounded-[35px] overflow-hidden flex flex-col border border-black/40">

          {/* Status Bar */}
          <div className="relative h-8 px-5 bg-[#FAF8F6] flex items-center justify-between text-[11px] font-semibold text-[#1C1917] shrink-0 z-30">
            <span className="tabular-nums">9:41</span>

            {/* Punch Hole Camera */}
            <div
              className="absolute left-1/2 -translate-x-1/2 top-[9px] w-[11px] h-[11px] rounded-full bg-[#111111] ring-2 ring-[#292524]/30"
              aria-hidden="true"
            />

            <div className="flex items-center gap-1.5">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <Battery className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* App Viewport */}
          <div className="relative flex-1 min-h-0 min-w-0 overflow-hidden flex flex-col">
            {children}
          </div>

          {/* Gesture Bar */}
          <div className="h-6 bg-white flex items-center justify-center shrink-0 border-t border-black/[0.04]">
            <div className="w-24 h-1 rounded-full bg-[#1C1917]/25" />
          </div>
        </div>
      </div>
    </div>
  );
}

interface BrowserMonitorFrameProps {
  url: string;
  pageTitle: string;
  onRefresh?: () => void;
  children: React.ReactNode;
}

export function BrowserMonitorFrame({
  url,
  pageTitle,
  onRefresh,
  children,
}: BrowserMonitorFrameProps) {
  return (
    <div className="w-full max-w-[1400px] mx-auto px-3 sm:px-6 pt-3 pb-4 flex flex-col items-center">

      {/* Monitor Outer Bezel */}
      <div className="w-full bg-[#1E1D1B] rounded-t-2xl rounded-b-xl p-2 sm:p-2.5 shadow-[0_24px_60px_-18px_rgba(28,25,23,0.3)] border border-[#35322E]">

        {/* Browser Chrome */}
        <div className="bg-[#F4F1EC] rounded-t-lg border-b border-[#E5DFD7] px-3.5 py-2 flex items-center justify-between gap-4">

          {/* Window Controls */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48]/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]/70" />
            </div>

            <div className="hidden sm:flex items-center bg-white border border-[#E5DFD7] rounded-md px-3 py-1 text-xs font-medium text-[#1C1917] max-w-[240px] truncate">
              {pageTitle}
            </div>
          </div>

          {/* Address Bar */}
          <div className="flex-1 max-w-xl bg-white border border-[#E5DFD7] rounded-md px-3 py-1 flex items-center gap-2 text-xs text-[#57534E] font-mono truncate">
            <Lock className="w-3 h-3 text-[#16A34A] shrink-0" aria-hidden="true" />
            <span className="truncate">{url}</span>
          </div>

          {/* Refresh */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              title="Refresh portal data"
              className="p-1.5 rounded-md text-[#57534E] hover:text-[#1C1917] hover:bg-black/5 transition-colors cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Desktop Web Viewport */}
        <div className="bg-white rounded-b-lg overflow-hidden h-[calc(100vh-146px)] min-h-[560px] overflow-y-auto device-scroll">
          {children}
        </div>
      </div>

      {/* Monitor Stand */}
      <div className="w-28 h-3 bg-[#D6D0C8] border-x border-[#C4BDB3]" aria-hidden="true" />
      <div className="w-56 h-1.5 bg-[#C4BDB3] rounded-full shadow-sm" aria-hidden="true" />
    </div>
  );
}

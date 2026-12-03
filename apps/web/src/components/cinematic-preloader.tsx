"use client";

import { useEffect, useState } from "react";

export default function CinematicPreloader() {
  const [progress, setProgress] = useState(100);
  const [isVisible, setIsVisible] = useState(true);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const duration = 2600;
    const startedAt = Date.now();

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const nextProgress = Math.max(0, 100 - Math.floor((elapsed / duration) * 100));

      setProgress(nextProgress);

      if (nextProgress <= 0) {
        window.clearInterval(interval);
        setIsLeaving(true);
        window.setTimeout(() => setIsVisible(false), 550);
      }
    }, 25);

    return () => window.clearInterval(interval);
  }, []);

  if (!isVisible) return null;

  return (
    <div
      aria-label="Loading SATADEEP ROY Creative Universe"
      role="status"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#03060D]/55 px-6 backdrop-blur-xl transition-opacity duration-500 ${
        isLeaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center text-center">
        <div
          className="relative flex h-36 w-36 items-center justify-center rounded-full p-[3px] shadow-[0_0_55px_rgba(14,165,233,0.22)] sm:h-44 sm:w-44"
          style={{
            background: `conic-gradient(#38BDF8 ${progress}%, rgba(148,163,184,0.16) ${progress}%)`,
          }}
        >
          <div className="absolute inset-[5px] rounded-full border border-cyan-300/10 bg-[#05070D]/95" />
          <div className="absolute inset-[-5px] rounded-full border border-t-cyan-300/80 border-r-blue-500/40 border-b-transparent border-l-transparent animate-spin" />
          <div className="relative flex flex-col items-center">
            <span className="text-4xl font-black tabular-nums tracking-tight text-white sm:text-5xl">
              {progress}%
            </span>
            <span className="mt-1 text-[9px] font-semibold tracking-[0.35em] text-cyan-300 sm:text-[10px]">
              LOADING
            </span>
          </div>
        </div>

        <p className="mt-9 text-lg font-black tracking-[0.22em] text-white sm:text-xl">
          SATADEEP<span className="text-cyan-400">.</span> ROY
        </p>
        <p className="mt-2 text-[9px] tracking-[0.38em] text-slate-400 sm:text-[10px]">
          THE CREATIVE UNIVERSE
        </p>
        <p className="mt-7 text-[9px] tracking-[0.3em] text-cyan-300/70">
          PREPARING YOUR EXPERIENCE
        </p>
      </div>
    </div>
  );
}

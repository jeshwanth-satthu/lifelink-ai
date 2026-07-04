import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 2200;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else {
        setTimeout(() => setDone(true), 350);
        setTimeout(onComplete, 1100);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink-950"
          exit={{ opacity: 0, filter: 'blur(20px)' }}
          transition={{ duration: 0.7, ease: 'easeInOut' }}
        >
          {/* Background grid */}
          <div className="absolute inset-0 bg-grid opacity-30" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.15),transparent_60%)]" />

          {/* Rotating rings */}
          <div className="relative mb-12 h-44 w-44">
            <motion.div
              className="absolute inset-0 rounded-full border border-blue-500/30"
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
              className="absolute inset-3 rounded-full border border-cyan-400/30 border-t-cyan-400"
              animate={{ rotate: -360 }}
              transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
              className="absolute inset-6 rounded-full border border-red-500/30 border-t-red-500"
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <svg viewBox="0 0 64 64" className="h-16 w-16">
                <defs>
                  <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#3B82F6" />
                    <stop offset="1" stopColor="#06B6D4" />
                  </linearGradient>
                </defs>
                <path d="M32 8 L52 20 V44 L32 56 L12 44 V20 Z" fill="none" stroke="url(#lg)" strokeWidth="2" />
                <path d="M32 20 L42 26 V38 L32 44 L22 38 V26 Z" fill="url(#lg)" opacity="0.9" />
                <circle cx="32" cy="32" r="3" fill="#fff" />
              </svg>
            </div>
          </div>

          <div className="relative z-10 text-center">
            <div className="font-display text-2xl font-semibold tracking-tight text-white">
              LifeLink <span className="text-gradient-cyan">AI</span>
            </div>
            <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.4em] text-blue-300/60">
              Multi-Agent Disaster Response
            </div>
          </div>

          {/* Progress bar */}
          <div className="relative z-10 mt-10 h-[2px] w-64 overflow-hidden rounded-full bg-white/5">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="relative z-10 mt-3 flex w-64 items-center justify-between font-mono text-[10px] text-white/40">
            <span>INITIALIZING AGENTS</span>
            <span className="text-cyan-300">{progress}%</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { Suspense, lazy, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Play, Siren, Activity, Radio, ShieldPlus } from 'lucide-react';
import { scrollToId } from '../../hooks/useLenis';

const CityScene = lazy(() => import('../three/CityScene'));

const floatingAlerts = [
  { icon: Siren, label: 'Flood Alert', sub: 'Chennai · Critical', color: '#3B82F6', top: '18%', left: '6%' },
  { icon: Activity, label: 'M5.8 Quake', sub: 'Kathmandu · High', color: '#F59E0B', top: '32%', right: '7%' },
  { icon: Radio, label: 'Rescue Dispatched', sub: 'Los Angeles · 12 units', color: '#EF4444', top: '62%', left: '4%' },
  { icon: ShieldPlus, label: 'Shelter Open', sub: 'Manila · 1,200 cap', color: '#10B981', top: '72%', right: '5%' },
];

export default function Hero() {
  const [show3D, setShow3D] = useState(true);

  return (
    <section id="hero" className="relative min-h-screen w-full overflow-hidden">
      {/* 3D Canvas background */}
      <div className="absolute inset-0">
        {show3D && (
          <Suspense fallback={<div className="h-full w-full bg-ink-950" />}>
            <CityScene />
          </Suspense>
        )}
        {/* Vignette + gradient overlays */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#05070B_85%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-ink-950 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink-950/80 to-transparent" />
      </div>

      {/* Floating emergency alerts */}
      {floatingAlerts.map((a, i) => (
        <motion.div
          key={a.label}
          className="pointer-events-auto absolute z-20 hidden lg:block"
          style={{ top: a.top, left: a.left, right: a.right }}
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 1 + i * 0.2, duration: 0.6, ease: 'easeOut' }}
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
            className="glass-strong relative w-52 overflow-hidden rounded-xl p-3"
          >
            <div className="absolute left-0 top-0 h-full w-1" style={{ background: a.color }} />
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `${a.color}22`, border: `1px solid ${a.color}55` }}>
                <a.icon className="h-4 w-4" style={{ color: a.color }} />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">{a.label}</div>
                <div className="truncate font-mono text-[10px] text-white/50">{a.sub}</div>
              </div>
              <span className="ml-auto h-2 w-2 animate-pulse rounded-full" style={{ background: a.color }} />
            </div>
          </motion.div>
        </motion.div>
      ))}

      {/* Center content */}
      <div className="relative z-30 mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-4 pt-24 text-center sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 backdrop-blur-md"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/70">
            Live · 142 Active Incidents Worldwide
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.9, ease: 'easeOut' }}
          className="font-display text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[5.5rem]"
        >
          When Every Second Counts,
          <br />
          <span className="shimmer-text">AI Responds.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, duration: 0.8 }}
          className="mx-auto mt-6 max-w-2xl text-base text-white/65 sm:text-lg"
        >
          LifeLink AI is an intelligent multi-agent emergency coordination platform that helps
          governments, hospitals, NGOs, volunteers, and citizens respond faster during disasters.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
        >
          <button
            onClick={() => scrollToId('#cta')}
            data-cursor="hover"
            className="group relative overflow-hidden rounded-xl px-7 py-3.5 text-sm font-semibold text-white"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 bg-[length:200%_100%] transition-all duration-500 group-hover:bg-[position:100%_0]" />
            <span className="absolute inset-0 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100 bg-gradient-to-r from-blue-600 to-cyan-500" />
            <span className="relative flex items-center gap-2">
              Request AI Assistance
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </button>
          <button
            onClick={() => scrollToId('#platform')}
            data-cursor="hover"
            className="group flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/10"
          >
            <Play className="h-4 w-4 text-cyan-300" />
            Explore Platform
          </button>
        </motion.div>

        {/* Live emergency feed ticker */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          className="mt-14 w-full max-w-4xl"
        >
          <div className="glass relative overflow-hidden rounded-xl">
            <div className="flex items-center gap-3 border-b border-white/5 px-4 py-2.5">
              <span className="flex h-2 w-2">
                <span className="absolute inline-flex h-2 w-2 animate-ping rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/60">
                Live Emergency Feed
              </span>
              <span className="ml-auto font-mono text-[10px] text-white/40">Updated 12s ago</span>
            </div>
            <div className="mask-fade-x overflow-hidden">
              <div className="flex animate-marquee gap-3 py-2.5">
                {[...Array(2)].map((_, dup) => (
                  <div key={dup} className="flex shrink-0 gap-3">
                    {[
                      { t: 'Flood', l: 'Chennai, IN', s: 'Critical', c: '#3B82F6' },
                      { t: 'Wildfire', l: 'Los Angeles, US', s: 'Critical', c: '#EF4444' },
                      { t: 'Cyclone', l: 'Manila, PH', s: 'High', c: '#06B6D4' },
                      { t: 'Earthquake', l: 'Kathmandu, NP', s: 'High', c: '#F59E0B' },
                      { t: 'Medical', l: 'Lagos, NG', s: 'Moderate', c: '#10B981' },
                      { t: 'Landslide', l: 'Quito, EC', s: 'High', c: '#F59E0B' },
                    ].map((e, i) => (
                      <div key={`${dup}-${i}`} className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/5 px-3 py-1.5">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: e.c }} />
                        <span className="font-mono text-[10px] text-white/80">{e.t}</span>
                        <span className="font-mono text-[10px] text-white/40">·</span>
                        <span className="font-mono text-[10px] text-white/50">{e.l}</span>
                        <span className="font-mono text-[10px] text-white/40">·</span>
                        <span className="font-mono text-[10px]" style={{ color: e.c }}>{e.s}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Scroll hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-6 left-1/2 z-30 -translate-x-1/2"
      >
        <div className="flex h-10 w-6 items-start justify-center rounded-full border border-white/20 p-1.5">
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="h-2 w-1 rounded-full bg-cyan-300"
          />
        </div>
      </motion.div>

      {/* 3D fallback toggle (for low-perf devices) */}
      <AnimatePresence>
        {!show3D && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setShow3D(true)}
            className="absolute bottom-6 right-6 z-30 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/60"
          >
            Reload 3D Scene
          </motion.button>
        )}
      </AnimatePresence>
    </section>
  );
}

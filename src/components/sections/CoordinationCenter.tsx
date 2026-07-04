import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { agents } from '../../data/content';
import SectionHeading from '../SectionHeading';

const PlanningIcon = agents[0].icon;

export default function CoordinationCenter() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 600, h: 600 });
  const [active, setActive] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        const w = containerRef.current.clientWidth;
        setSize({ w, h: w });
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setTick((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const center = { x: size.w / 2, y: size.h / 2 };
  const scale = size.w / 600;

  return (
    <section id="agents" className="relative py-24 sm:py-32">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.08),transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="AI Coordination Center"
          title={<>Ten specialized agents, <span className="text-gradient-cyan">one mission</span></>}
          subtitle="A multi-agent system where each AI specializes in one domain — coordinated by a central Planning Agent that orchestrates the entire response in real time."
        />

        <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
          {/* Orbit visualization */}
          <div ref={containerRef} className="relative mx-auto aspect-square w-full max-w-[640px]">
            {/* Concentric orbit rings */}
            {[3.2, 4.4, 5.4, 6.2, 7.0, 7.8, 8.6, 9.4, 10.2].map((r, i) => (
              <div
                key={i}
                className="absolute rounded-full border border-white/5"
                style={{
                  width: `${r * 30 * scale}px`,
                  height: `${r * 30 * scale}px`,
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              />
            ))}

            {/* SVG connection lines */}
            <svg className="absolute inset-0 h-full w-full" style={{ overflow: 'visible' }}>
              <defs>
                <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx={center.x} cy={center.y} r={120 * scale} fill="url(#centerGlow)" />
              {agents.filter((a) => a.orbit > 0).map((a, i) => {
                const angle = tick * a.speed + a.phase;
                const x = center.x + Math.cos(angle) * a.orbit * 30 * scale;
                const y = center.y + Math.sin(angle) * a.orbit * 30 * scale;
                const isActive = active === a.id;
                return (
                  <line
                    key={i}
                    x1={center.x}
                    y1={center.y}
                    x2={x}
                    y2={y}
                    stroke={a.color}
                    strokeWidth={isActive ? 1.5 : 0.5}
                    strokeOpacity={isActive ? 0.8 : 0.25}
                    strokeDasharray={isActive ? '0' : '4 4'}
                  />
                );
              })}
            </svg>

            {/* Center Planning Agent */}
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ width: `${120 * scale}px`, height: `${120 * scale}px` }}
            >
              <div className="relative flex h-full w-full items-center justify-center">
                <div className="absolute inset-0 animate-pulse-glow rounded-full bg-blue-500/30 blur-2xl" />
                <div className="absolute inset-2 rounded-full border border-blue-400/40" />
                <div className="absolute inset-4 rounded-full border border-cyan-400/30 animate-spin-slow" style={{ borderTopColor: '#06B6D4' }} />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-blue-400/50 bg-ink-900 shadow-[0_0_40px_-5px_rgba(59,130,246,0.7)]">
                  <PlanningIcon className="h-7 w-7 text-blue-300" />
                </div>
                <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap text-center">
                  <div className="font-display text-xs font-semibold text-white">{agents[0].name}</div>
                  <div className="font-mono text-[9px] uppercase tracking-wider text-blue-300/60">{agents[0].role}</div>
                </div>
              </div>
            </div>

            {/* Orbiting agents */}
            {agents.filter((a) => a.orbit > 0).map((a) => {
              const angle = tick * a.speed + a.phase;
              const x = Math.cos(angle) * a.orbit * 30 * scale;
              const y = Math.sin(angle) * a.orbit * 30 * scale;
              const isActive = active === a.id;
              return (
                <div
                  key={a.id}
                  className="absolute left-1/2 top-1/2"
                  style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}
                  onMouseEnter={() => setActive(a.id)}
                  onMouseLeave={() => setActive(null)}
                  data-cursor="hover"
                >
                  <motion.div
                    animate={{ scale: isActive ? 1.15 : 1 }}
                    className="relative flex h-12 w-12 items-center justify-center rounded-full border bg-ink-900/90 backdrop-blur-md transition-colors"
                    style={{
                      borderColor: isActive ? a.color : 'rgba(255,255,255,0.1)',
                      boxShadow: isActive ? `0 0 24px -4px ${a.color}` : 'none',
                    }}
                  >
                    <a.icon className="h-5 w-5" style={{ color: a.color }} />
                    <span
                      className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full"
                      style={{ background: a.color, boxShadow: `0 0 8px ${a.color}` }}
                    />
                  </motion.div>
                </div>
              );
            })}
          </div>

          {/* Agent list */}
          <div className="flex flex-col gap-2.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/40">Agent Network</span>
              <span className="font-mono text-[10px] text-cyan-300">10 / 10 ONLINE</span>
            </div>
            <div className="flex flex-col gap-2">
              {agents.map((a, i) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05, duration: 0.5 }}
                  onMouseEnter={() => setActive(a.id)}
                  onMouseLeave={() => setActive(null)}
                  data-cursor="hover"
                  className={`group flex items-center gap-3 rounded-xl border p-3 transition-all ${
                    active === a.id ? 'glass-strong' : 'glass border-white/5'
                  }`}
                  style={active === a.id ? { borderColor: `${a.color}55` } : {}}
                >
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg border"
                    style={{ background: `${a.color}15`, borderColor: `${a.color}40` }}
                  >
                    <a.icon className="h-4 w-4" style={{ color: a.color }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-white">{a.name}</div>
                    <div className="truncate font-mono text-[10px] text-white/40">{a.role}</div>
                  </div>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: a.color, boxShadow: `0 0 6px ${a.color}` }} />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity, TrendingUp, AlertTriangle, Building2, Users, HeartPulse,
  Cpu, ArrowUpRight, BarChart3, Clock,
} from 'lucide-react';
import SectionHeading from '../SectionHeading';

function MiniChart({ color, data }: { color: string; data: number[] }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 100;
  const h = 32;
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((d - min) / range) * h;
    return `${x},${y}`;
  }).join(' ');
  const area = `0,${h} ${points} ${w},${h}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`g-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.4} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#g-${color.replace('#', '')})`} />
      <polyline points={points} fill="none" stroke={color} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Heatmap() {
  const cells = Array.from({ length: 7 * 12 }, (_, i) => {
    const intensity = Math.random();
    return { i, intensity };
  });
  const colors = ['#0B1220', '#1A2233', '#3B82F6', '#06B6D4', '#EF4444'];
  return (
    <div className="grid grid-cols-12 gap-1">
      {cells.map((c) => (
        <div
          key={c.i}
          className="aspect-square rounded-sm"
          style={{ background: colors[Math.floor(c.intensity * 4)] }}
        />
      ))}
    </div>
  );
}

export default function DashboardPreview() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 2000);
    return () => clearInterval(id);
  }, []);

  const timeline = [
    { time: '14:32', event: 'Flood alert raised · Chennai', color: '#3B82F6' },
    { time: '14:34', event: 'Planning Agent dispatched 12 units', color: '#06B6D4' },
    { time: '14:36', event: 'Hospital Agent reserved 40 ICU beds', color: '#10B981' },
    { time: '14:38', event: 'Shelter Agent opened 3 shelters', color: '#F59E0B' },
    { time: '14:40', event: 'Volunteer teams mobilized (240)', color: '#EF4444' },
  ];

  const chartData = Array.from({ length: 20 }, (_, i) => 30 + Math.sin(i * 0.5 + tick) * 15 + Math.random() * 10);

  return (
    <section id="dashboard" className="relative py-24 sm:py-32">
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Dashboard Preview"
          title={<>Mission control for <span className="text-gradient-cyan">emergency response</span></>}
          subtitle="A futuristic admin dashboard with analytics, heatmaps, incident timelines, resource tracking, shelter occupancy, hospital capacity, and volunteer status — all in one live view."
        />

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="mt-14 overflow-hidden rounded-2xl glass-strong p-2"
        >
          {/* Browser chrome */}
          <div className="flex items-center gap-2 px-3 py-2">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-500/70" />
            </div>
            <div className="mx-auto flex items-center gap-2 rounded-md border border-white/5 bg-white/5 px-3 py-1 font-mono text-[10px] text-white/40">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              app.lifelink.ai/dashboard
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 p-2 lg:grid-cols-12 lg:grid-rows-[auto_auto_auto]">
            {/* Top KPI row */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:col-span-12">
              {[
                { label: 'Active Incidents', value: '142', delta: '+8', icon: AlertTriangle, color: '#EF4444' },
                { label: 'Response Time', value: '4.2m', delta: '-23%', icon: Clock, color: '#10B981' },
                { label: 'Hospitals Online', value: '1,840', delta: '+12', icon: Building2, color: '#3B82F6' },
                { label: 'Volunteers Active', value: '28,640', delta: '+1.2k', icon: Users, color: '#06B6D4' },
              ].map((k) => (
                <div key={k.label} className="rounded-xl border border-white/5 bg-ink-900/60 p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ background: `${k.color}15` }}>
                      <k.icon className="h-3.5 w-3.5" style={{ color: k.color }} />
                    </div>
                    <span className="flex items-center gap-0.5 font-mono text-[10px]" style={{ color: k.color }}>
                      <ArrowUpRight className="h-3 w-3" /> {k.delta}
                    </span>
                  </div>
                  <div className="mt-2 font-display text-xl font-semibold text-white">{k.value}</div>
                  <div className="font-mono text-[10px] text-white/40">{k.label}</div>
                </div>
              ))}
            </div>

            {/* Main chart */}
            <div className="rounded-xl border border-white/5 bg-ink-900/60 p-4 lg:col-span-8 lg:row-span-2">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-cyan-300" />
                  <span className="text-sm font-medium text-white">Response Analytics</span>
                </div>
                <div className="flex gap-1.5">
                  {['1H', '24H', '7D', '30D'].map((t, i) => (
                    <span key={t} className={`rounded px-2 py-0.5 font-mono text-[10px] ${i === 1 ? 'bg-cyan-500/20 text-cyan-300' : 'text-white/40'}`}>{t}</span>
                  ))}
                </div>
              </div>
              <div className="h-40">
                <MiniChart color="#06B6D4" data={chartData} />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/5 pt-3">
                <div>
                  <div className="font-mono text-[10px] text-white/40">AVG RESPONSE</div>
                  <div className="font-display text-sm text-white">4.2 min</div>
                </div>
                <div>
                  <div className="font-mono text-[10px] text-white/40">DISPATCHED</div>
                  <div className="font-display text-sm text-white">1,284</div>
                </div>
                <div>
                  <div className="font-mono text-[10px] text-white/40">SUCCESS RATE</div>
                  <div className="font-display text-sm text-green-400">97.4%</div>
                </div>
              </div>
            </div>

            {/* Hospital capacity */}
            <div className="rounded-xl border border-white/5 bg-ink-900/60 p-4 lg:col-span-4 lg:row-span-2">
              <div className="mb-3 flex items-center gap-2">
                <HeartPulse className="h-4 w-4 text-red-400" />
                <span className="text-sm font-medium text-white">Hospital Capacity</span>
              </div>
              <div className="space-y-2.5">
                {[
                  { name: 'Central Hospital', used: 78, color: '#EF4444' },
                  { name: 'Riverside Medical', used: 45, color: '#F59E0B' },
                  { name: 'St. Mary General', used: 62, color: '#3B82F6' },
                  { name: 'Coastal Health', used: 31, color: '#10B981' },
                ].map((h) => (
                  <div key={h.name}>
                    <div className="mb-1 flex items-center justify-between text-[11px]">
                      <span className="text-white/70">{h.name}</span>
                      <span className="font-mono" style={{ color: h.color }}>{h.used}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${h.used}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${h.color}, ${h.color}88)` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Heatmap */}
            <div className="rounded-xl border border-white/5 bg-ink-900/60 p-4 lg:col-span-5">
              <div className="mb-3 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-amber-400" />
                <span className="text-sm font-medium text-white">Risk Heatmap</span>
              </div>
              <Heatmap />
              <div className="mt-2 flex items-center justify-between font-mono text-[9px] text-white/40">
                <span>Low</span><span>Medium</span><span>High</span><span>Critical</span>
              </div>
            </div>

            {/* Incident timeline */}
            <div className="rounded-xl border border-white/5 bg-ink-900/60 p-4 lg:col-span-7">
              <div className="mb-3 flex items-center gap-2">
                <Activity className="h-4 w-4 text-cyan-300" />
                <span className="text-sm font-medium text-white">Incident Timeline</span>
              </div>
              <div className="space-y-2">
                {timeline.map((t, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <span className="font-mono text-[10px] text-white/40">{t.time}</span>
                    <span className="h-2 w-2 rounded-full" style={{ background: t.color, boxShadow: `0 0 6px ${t.color}` }} />
                    <span className="text-xs text-white/70">{t.event}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Shelter + Volunteer status */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-12 lg:grid-cols-2">
              <div className="rounded-xl border border-white/5 bg-ink-900/60 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-cyan-400" />
                  <span className="text-sm font-medium text-white">Shelter Occupancy</span>
                </div>
                <div className="flex items-end gap-1.5">
                  {[40, 65, 80, 55, 70, 90, 45, 60, 75, 50, 85, 35].map((v, i) => (
                    <div key={i} className="flex-1">
                      <motion.div
                        initial={{ height: 0 }}
                        whileInView={{ height: `${v}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.04, duration: 0.6 }}
                        className="rounded-t bg-gradient-to-t from-cyan-500/40 to-cyan-400"
                        style={{ height: `${v}%`, minHeight: '4px' }}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between font-mono text-[9px] text-white/40">
                  <span>12 shelters</span><span>Avg 67%</span>
                </div>
              </div>
              <div className="rounded-xl border border-white/5 bg-ink-900/60 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-blue-400" />
                  <span className="text-sm font-medium text-white">AI Decisions / min</span>
                </div>
                <div className="flex items-end gap-1.5">
                  {[30, 45, 38, 52, 48, 65, 70, 58, 72, 80, 75, 88].map((v, i) => (
                    <div key={i} className="flex-1">
                      <motion.div
                        initial={{ height: 0 }}
                        whileInView={{ height: `${v}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.04, duration: 0.6 }}
                        className="rounded-t bg-gradient-to-t from-blue-500/40 to-blue-400"
                        style={{ height: `${v}%`, minHeight: '4px' }}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between font-mono text-[9px] text-white/40">
                  <span>Last 12 min</span><span>Peak 88</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

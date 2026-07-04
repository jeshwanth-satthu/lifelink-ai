import { motion } from 'framer-motion';
import { emergencies } from '../../data/content';
import SectionHeading from '../SectionHeading';

const severityStyles: Record<string, string> = {
  Critical: 'text-red-400 bg-red-500/10 border-red-500/30',
  High: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Moderate: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
  Low: 'text-green-400 bg-green-500/10 border-green-500/30',
};

export default function EmergencyFeed() {
  return (
    <section id="feed" className="relative py-24 sm:py-32">
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Live Emergency Feed"
          title={<>Real-time incidents, <span className="text-gradient-cyan">AI-triaged</span> instantly</>}
          subtitle="A unified live view of every active disaster worldwide — severity, location, and AI response status, updated in real time."
        />

        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {emergencies.map((e, i) => (
            <motion.div
              key={e.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: 'easeOut' }}
              whileHover={{ y: -6 }}
              data-cursor="hover"
              className="group relative overflow-hidden rounded-2xl glass p-5 transition-shadow hover:shadow-2xl"
              style={{ boxShadow: `0 0 0 0 ${e.color}` }}
            >
              {/* Top accent line */}
              <div className="absolute left-0 top-0 h-full w-1 transition-all duration-300 group-hover:w-1.5" style={{ background: e.color }} />

              {/* Glow on hover */}
              <div
                className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-40"
                style={{ background: e.color }}
              />

              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl border"
                    style={{ background: `${e.color}15`, borderColor: `${e.color}40` }}
                  >
                    <e.icon className="h-5 w-5" style={{ color: e.color }} />
                  </div>
                  <div>
                    <div className="font-display text-base font-semibold text-white">{e.type}</div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-white/40">{e.id}</div>
                  </div>
                </div>
                <span className={`rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${severityStyles[e.severity]}`}>
                  {e.severity}
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/40">Location</span>
                  <span className="font-medium text-white/90">{e.location}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/40">Affected</span>
                  <span className="font-mono text-white/90">{e.affected.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/40">Reported</span>
                  <span className="font-mono text-white/70">{e.time}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-lg border border-white/5 bg-white/5 px-3 py-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" style={{ background: e.color }} />
                  <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: e.color }} />
                </span>
                <span className="font-mono text-[11px] text-white/70">{e.status}</span>
                <span className="ml-auto font-mono text-[10px] text-white/30">AI · ACTIVE</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

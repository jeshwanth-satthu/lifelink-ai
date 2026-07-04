import { useState } from 'react';
import { motion } from 'framer-motion';
import { features } from '../../data/content';
import SectionHeading from '../SectionHeading';

export default function Features() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section id="features" className="relative py-24 sm:py-32">
      <div className="absolute inset-0 bg-grid-fine opacity-30" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Platform Features"
          title={<>Everything to coordinate a <span className="text-gradient-cyan">complete response</span></>}
          subtitle="From the first citizen report to the final after-action review — LifeLink AI unifies every capability first responders need."
        />

        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: 'easeOut' }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              data-cursor="hover"
              className="group relative overflow-hidden rounded-2xl glass p-6 transition-all duration-300 hover:-translate-y-1.5"
            >
              {/* Hover glow */}
              <div
                className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-30"
                style={{ background: f.color }}
              />

              {/* Top-right tag */}
              <span
                className="absolute right-4 top-4 rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider"
                style={{ borderColor: `${f.color}40`, color: f.color, background: `${f.color}10` }}
              >
                {f.tag}
              </span>

              {/* Icon */}
              <div className="relative mb-5">
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-110"
                  style={{ background: `${f.color}12`, borderColor: `${f.color}40` }}
                >
                  <f.icon className="h-7 w-7" style={{ color: f.color }} />
                </div>
                <div
                  className="absolute inset-0 -z-10 h-14 w-14 rounded-2xl opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-60"
                  style={{ background: f.color }}
                />
              </div>

              <h3 className="font-display text-lg font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">{f.desc}</p>

              {/* Bottom indicator */}
              <div className="mt-5 flex items-center gap-2">
                <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                <motion.div
                  animate={{ opacity: hovered === i ? 1 : 0.4, x: hovered === i ? 0 : -4 }}
                  className="font-mono text-[10px] uppercase tracking-wider"
                  style={{ color: f.color }}
                >
                  Active
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

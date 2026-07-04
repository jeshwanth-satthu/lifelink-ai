import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import { testimonials } from '../../data/content';
import SectionHeading from '../SectionHeading';

export default function Testimonials() {
  return (
    <section id="testimonials" className="relative py-24 sm:py-32">
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Testimonials"
          title={<>Trusted by the people who <span className="text-gradient-cyan">run toward disaster</span></>}
          subtitle="Emergency leaders, hospital coordinators, and field operators rely on LifeLink AI when lives are on the line."
        />

        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: 'easeOut' }}
              whileHover={{ y: -6 }}
              data-cursor="hover"
              className="group relative overflow-hidden rounded-2xl glass p-6"
            >
              <div
                className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-25"
                style={{ background: t.color }}
              />

              <Quote className="h-8 w-8 opacity-30" style={{ color: t.color }} />

              <p className="mt-4 text-base leading-relaxed text-white/80">"{t.quote}"</p>

              <div className="mt-6 flex items-center gap-3 border-t border-white/5 pt-4">
                <div className="relative">
                  <div className="absolute inset-0 rounded-full opacity-60 blur-md" style={{ background: t.color }} />
                  <img
                    src={t.avatar}
                    alt={t.name}
                    loading="lazy"
                    className="relative h-11 w-11 rounded-full object-cover ring-2 ring-white/10"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-ink-900" style={{ background: t.color }} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{t.name}</div>
                  <div className="font-mono text-[10px] text-white/40">{t.role}</div>
                  <div className="font-mono text-[10px]" style={{ color: t.color }}>{t.org}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

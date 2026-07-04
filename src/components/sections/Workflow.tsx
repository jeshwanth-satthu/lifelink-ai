import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { workflow } from '../../data/content';
import SectionHeading from '../SectionHeading';

export default function Workflow() {
  const ref = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 70%', 'end 30%'],
  });
  const progressHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      const idx = Math.min(workflow.length - 1, Math.floor(v * workflow.length));
      setActiveStep(idx);
    });
    return () => unsub();
  }, [scrollYProgress]);

  return (
    <section id="workflow" className="relative py-24 sm:py-32">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.06),transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="AI Workflow Timeline"
          title={<>From citizen report to <span className="text-gradient-cyan">coordinated response</span></>}
          subtitle="Every emergency follows a precise 11-step AI workflow — orchestrated in seconds, not hours."
        />

        <div ref={ref} className="relative mt-16">
          {/* Center vertical line */}
          <div className="absolute left-4 top-0 h-full w-px bg-white/10 md:left-1/2 md:-translate-x-1/2">
            <motion.div
              className="w-full bg-gradient-to-b from-blue-500 via-cyan-400 to-red-500"
              style={{ height: progressHeight }}
            />
          </div>

          <div className="space-y-8 md:space-y-12">
            {workflow.map((step, i) => {
              const isLeft = i % 2 === 0;
              const isActive = i <= activeStep;
              return (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className={`relative flex items-center gap-6 pl-12 md:pl-0 ${isLeft ? 'md:flex-row' : 'md:flex-row-reverse'}`}
                >
                  {/* Node */}
                  <div className="absolute left-4 top-1/2 -translate-x-1/2 -translate-y-1/2 md:left-1/2">
                    <motion.div
                      animate={{
                        scale: i === activeStep ? 1.2 : 1,
                        boxShadow: i === activeStep ? `0 0 24px ${step.color}` : `0 0 0px ${step.color}`,
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-full border-2 bg-ink-950"
                      style={{ borderColor: isActive ? step.color : 'rgba(255,255,255,0.15)' }}
                    >
                      <step.icon className="h-4 w-4" style={{ color: isActive ? step.color : 'rgba(255,255,255,0.4)' }} />
                    </motion.div>
                  </div>

                  {/* Card */}
                  <div className={`flex-1 ${isLeft ? 'md:pr-12 md:text-right' : 'md:pl-12'}`}>
                    <motion.div
                      whileHover={{ y: -4 }}
                      data-cursor="hover"
                      className="group relative overflow-hidden rounded-2xl glass p-5"
                      style={isActive ? { borderColor: `${step.color}40` } : {}}
                    >
                      <div
                        className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-30"
                        style={{ background: step.color }}
                      />
                      <div className={`flex items-center gap-2 ${isLeft ? 'md:flex-row-reverse' : ''}`}>
                        <span
                          className="font-mono text-xs font-semibold"
                          style={{ color: step.color }}
                        >
                          {step.step}
                        </span>
                        <span className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
                      </div>
                      <h3 className="mt-2 font-display text-base font-semibold text-white">{step.title}</h3>
                      <p className="mt-1.5 text-sm text-white/55">{step.desc}</p>
                    </motion.div>
                  </div>

                  {/* Spacer for opposite side on desktop */}
                  <div className="hidden flex-1 md:block" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

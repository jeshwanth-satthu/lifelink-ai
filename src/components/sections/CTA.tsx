import { motion } from 'framer-motion';
import { ArrowRight, PhoneCall } from 'lucide-react';
import { scrollToId } from '../../hooks/useLenis';

export default function CTA() {
  return (
    <section id="cta" className="relative py-24 sm:py-32">
      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative overflow-hidden rounded-3xl glass-strong p-8 text-center sm:p-16"
        >
          {/* Animated background */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="absolute bottom-0 right-0 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-red-500/10 blur-3xl" />
          </div>

          <div className="relative">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/70">24/7 Emergency Ready</span>
            </div>

            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">
              When disaster strikes,
              <br />
              <span className="shimmer-text">AI is already responding.</span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-base text-white/60">
              Join governments, hospitals, and NGOs using LifeLink AI to coordinate faster, smarter, and save more lives.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <button
                onClick={() => scrollToId('#cta')}
                data-cursor="hover"
                className="group relative overflow-hidden rounded-xl px-7 py-3.5 text-sm font-semibold text-white"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 bg-[length:200%_100%] transition-all duration-500 group-hover:bg-[position:100%_0]" />
                <span className="relative flex items-center gap-2">
                  Request AI Assistance
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
              <a
                href="tel:+18005435346"
                data-cursor="hover"
                className="group flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/10"
              >
                <PhoneCall className="h-4 w-4 text-red-400" />
                Emergency Hotline
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-mono text-[10px] uppercase tracking-wider text-white/40">
              <span>SOC 2 Type II</span>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span>HIPAA Compliant</span>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span>ISO 27001</span>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span>FedRAMP Ready</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

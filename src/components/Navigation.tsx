import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Activity } from 'lucide-react';
import { navLinks } from '../data/content';
import { scrollToId, scrollToTop } from '../hooks/useLenis';

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    setTimeout(() => scrollToId(href), 50);
  };

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
        className={`fixed left-0 right-0 top-0 z-[70] transition-all duration-500 ${
          scrolled ? 'py-3' : 'py-5'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={`flex items-center justify-between rounded-2xl px-4 py-3 transition-all duration-500 ${
              scrolled ? 'glass-strong shadow-2xl shadow-black/40' : 'bg-transparent'
            }`}
          >
            {/* Logo */}
            <button onClick={scrollToTop} className="group flex items-center gap-2.5" data-cursor="hover">
              <div className="relative h-9 w-9">
                <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 opacity-80 blur-md transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-ink-900">
                  <Activity className="h-5 w-5 text-cyan-300" strokeWidth={2.5} />
                </div>
              </div>
              <div className="font-display text-lg font-semibold tracking-tight text-white">
                LifeLink <span className="text-gradient-cyan">AI</span>
              </div>
            </button>

            {/* Desktop nav */}
            <nav className="hidden items-center gap-1 md:flex">
              {navLinks.map((l) => (
                <button
                  key={l.href}
                  onClick={() => go(l.href)}
                  data-cursor="hover"
                  className="group relative rounded-lg px-4 py-2 text-sm text-white/70 transition-colors hover:text-white"
                >
                  {l.label}
                  <span className="absolute inset-x-3 -bottom-0.5 h-px origin-left scale-x-0 bg-gradient-to-r from-blue-500 to-cyan-400 transition-transform duration-300 group-hover:scale-x-100" />
                </button>
              ))}
            </nav>

            <div className="hidden items-center gap-3 md:flex">
              <button
                onClick={() => go('#cta')}
                data-cursor="hover"
                className="group relative overflow-hidden rounded-xl px-5 py-2.5 text-sm font-medium text-white"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-500 transition-transform duration-300 group-hover:scale-105" />
                <span className="absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100 bg-gradient-to-r from-cyan-500 to-blue-600" />
                <span className="relative">Request AI Assistance</span>
              </button>
            </div>

            {/* Mobile toggle */}
            <button
              onClick={() => setOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white md:hidden"
              aria-label="Toggle menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-x-0 top-20 z-[65] mx-4 rounded-2xl glass-strong p-4 md:hidden"
          >
            <nav className="flex flex-col gap-1">
              {navLinks.map((l) => (
                <button
                  key={l.href}
                  onClick={() => go(l.href)}
                  className="rounded-lg px-4 py-3 text-left text-sm text-white/80 hover:bg-white/5"
                >
                  {l.label}
                </button>
              ))}
              <button
                onClick={() => go('#cta')}
                className="mt-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3 text-sm font-medium text-white"
              >
                Request AI Assistance
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

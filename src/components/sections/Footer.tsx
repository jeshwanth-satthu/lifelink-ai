import { Activity, Twitter, Linkedin, Github, Youtube, Mail } from 'lucide-react';
import { scrollToTop } from '../../hooks/useLenis';

const socials = [
  { icon: Twitter, label: 'Twitter', color: '#3B82F6' },
  { icon: Linkedin, label: 'LinkedIn', color: '#06B6D4' },
  { icon: Github, label: 'GitHub', color: '#10B981' },
  { icon: Youtube, label: 'YouTube', color: '#EF4444' },
  { icon: Mail, label: 'Email', color: '#F59E0B' },
];

const columns = [
  {
    title: 'Platform',
    links: ['AI Emergency Assistant', 'Digital Twin Dashboard', 'Live Disaster Map', 'Resource Allocation', 'Hospital Coordination'],
  },
  {
    title: 'Agents',
    links: ['Planning Agent', 'Incident Intelligence', 'Weather Agent', 'Shelter Agent', 'Volunteer Coordination'],
  },
  {
    title: 'Company',
    links: ['About', 'Mission', 'Careers', 'Press', 'Contact'],
  },
  {
    title: 'Resources',
    links: ['Documentation', 'API Reference', 'Case Studies', 'Security', 'Status'],
  },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-white/5 bg-ink-950">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-6">
          {/* Brand */}
          <div className="col-span-2">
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
            <p className="mt-4 max-w-xs text-sm text-white/50">
              AI-powered multi-agent disaster response and emergency coordination platform. When every second counts.
            </p>
            <div className="mt-6 flex gap-2">
              {socials.map((s) => (
                <button
                  key={s.label}
                  data-cursor="hover"
                  aria-label={s.label}
                  className="group relative flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 transition-all hover:border-white/20"
                >
                  <s.icon className="h-4 w-4 text-white/60 transition-colors group-hover:text-white" style={{ color: undefined }} />
                  <span
                    className="absolute inset-0 rounded-lg opacity-0 blur-md transition-opacity group-hover:opacity-40"
                    style={{ background: s.color }}
                  />
                  <s.icon className="absolute h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" style={{ color: s.color }} />
                </button>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/40">{col.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l}>
                    <button
                      data-cursor="hover"
                      className="text-sm text-white/60 transition-colors hover:text-white"
                    >
                      {l}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 sm:flex-row">
          <div className="font-mono text-[10px] text-white/40">
            © 2026 LifeLink AI · All rights reserved · Built for those who run toward disaster.
          </div>
          <div className="flex items-center gap-4 font-mono text-[10px] text-white/40">
            <button data-cursor="hover" className="hover:text-white">Privacy</button>
            <button data-cursor="hover" className="hover:text-white">Terms</button>
            <button data-cursor="hover" className="hover:text-white">Security</button>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

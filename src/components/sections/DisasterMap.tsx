import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Building2, ShieldPlus, Siren, CloudRain, Layers, X } from 'lucide-react';
import SectionHeading from '../SectionHeading';

// Major landmass points (lat, lng) -> simplified x,y on a 800x400 equirectangular projection
function project(lat: number, lng: number, w: number, h: number) {
  const x = ((lng + 180) / 360) * w;
  const y = ((90 - lat) / 180) * h;
  return { x, y };
}

const incidents = [
  { id: 'i1', type: 'Flood', lat: 13.08, lng: 80.27, color: '#3B82F6', severity: 'Critical', location: 'Chennai, IN' },
  { id: 'i2', type: 'Wildfire', lat: 34.05, lng: -118.24, color: '#EF4444', severity: 'Critical', location: 'Los Angeles, US' },
  { id: 'i3', type: 'Cyclone', lat: 14.59, lng: 120.97, color: '#06B6D4', severity: 'High', location: 'Manila, PH' },
  { id: 'i4', type: 'Earthquake', lat: 27.71, lng: 85.32, color: '#F59E0B', severity: 'High', location: 'Kathmandu, NP' },
  { id: 'i5', type: 'Medical', lat: 6.52, lng: 3.37, color: '#10B981', severity: 'Moderate', location: 'Lagos, NG' },
  { id: 'i6', type: 'Landslide', lat: -0.18, lng: -78.46, color: '#F59E0B', severity: 'High', location: 'Quito, EC' },
  { id: 'i7', type: 'Flood', lat: 25.0, lng: 90.0, color: '#3B82F6', severity: 'High', location: 'Dhaka, BD' },
  { id: 'i8', type: 'Wildfire', lat: -33.86, lng: 151.2, color: '#EF4444', severity: 'Moderate', location: 'Sydney, AU' },
];

const hospitals = [
  { lat: 40.71, lng: -74.0, name: 'NYC Medical Center' },
  { lat: 51.5, lng: -0.12, name: 'London Royal' },
  { lat: 35.68, lng: 139.69, name: 'Tokyo General' },
  { lat: -23.55, lng: -46.63, name: 'São Paulo Health' },
  { lat: 28.61, lng: 77.2, name: 'Delhi AIIMS' },
];

const shelters = [
  { lat: 19.43, lng: -99.13, name: 'Mexico City Shelter' },
  { lat: 1.35, lng: 103.82, name: 'Singapore Hub' },
  { lat: 55.75, lng: 37.62, name: 'Moscow Center' },
  { lat: -26.2, lng: 28.04, name: 'Johannesburg Camp' },
];

const routes = [
  { from: { lat: 40.71, lng: -74.0 }, to: { lat: 13.08, lng: 80.27 }, color: '#3B82F6' },
  { from: { lat: 51.5, lng: -0.12 }, to: { lat: 27.71, lng: 85.32 }, color: '#F59E0B' },
  { from: { lat: 35.68, lng: 139.69 }, to: { lat: 14.59, lng: 120.97 }, color: '#06B6D4' },
];

const layers = [
  { id: 'incidents', label: 'Incidents', icon: Siren, color: '#EF4444' },
  { id: 'hospitals', label: 'Hospitals', icon: Building2, color: '#10B981' },
  { id: 'shelters', label: 'Shelters', icon: ShieldPlus, color: '#06B6D4' },
  { id: 'routes', label: 'Rescue Routes', icon: MapPin, color: '#3B82F6' },
  { id: 'weather', label: 'Weather', icon: CloudRain, color: '#F59E0B' },
];

export default function DisasterMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 800, h: 400 });
  const [active, setActive] = useState<typeof incidents[0] | null>(null);
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    incidents: true,
    hospitals: true,
    shelters: true,
    routes: true,
    weather: true,
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        const w = containerRef.current.clientWidth;
        setDims({ w, h: w * 0.5 });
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

  const proj = useMemo(() => {
    return (lat: number, lng: number) => project(lat, lng, dims.w, dims.h);
  }, [dims]);

  return (
    <section id="map" className="relative py-24 sm:py-32">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.06),transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Interactive Disaster Map"
          title={<>A single live map of <span className="text-gradient-cyan">every response</span></>}
          subtitle="Visualize incidents, hospitals, shelters, rescue routes, and weather overlays — all on one interactive globe view."
        />

        <div className="mt-14 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
          {/* Map */}
          <div ref={containerRef} className="relative overflow-hidden rounded-2xl glass-strong p-4">
            {/* Header */}
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2">
                  <span className="absolute inline-flex h-2 w-2 animate-ping rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/60">Live Globe View</span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[10px] text-white/40">
                <span>SAT-LINK</span>
                <span className="h-1 w-1 rounded-full bg-green-400" />
                <span>SECURE</span>
              </div>
            </div>

            {/* SVG Map */}
            <div className="relative" style={{ height: dims.h }}>
              <svg viewBox={`0 0 ${dims.w} ${dims.h}`} className="absolute inset-0 h-full w-full">
                <defs>
                  <radialGradient id="oceanGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#0B1220" />
                    <stop offset="100%" stopColor="#05070B" />
                  </radialGradient>
                  <linearGradient id="landGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#1A2233" />
                    <stop offset="1" stopColor="#0B1220" />
                  </linearGradient>
                </defs>

                {/* Ocean background */}
                <rect width={dims.w} height={dims.h} fill="url(#oceanGlow)" />

                {/* Grid (lat/lng lines) */}
                {Array.from({ length: 9 }).map((_, i) => (
                  <line key={`v${i}`} x1={(i / 8) * dims.w} y1={0} x2={(i / 8) * dims.w} y2={dims.h} stroke="#3B82F6" strokeOpacity={0.06} strokeWidth={0.5} />
                ))}
                {Array.from({ length: 5 }).map((_, i) => (
                  <line key={`h${i}`} x1={0} y1={(i / 4) * dims.h} x2={dims.w} y2={(i / 4) * dims.h} stroke="#3B82F6" strokeOpacity={0.06} strokeWidth={0.5} />
                ))}

                {/* Stylized continents (simplified blobs) */}
                <g fill="url(#landGrad)" stroke="#3B82F6" strokeOpacity={0.25} strokeWidth={0.8}>
                  {/* North America */}
                  <path d="M 60 80 Q 100 60 160 70 Q 200 75 220 100 Q 230 130 210 160 Q 180 180 140 175 Q 100 170 80 140 Q 60 110 60 80 Z" />
                  {/* South America */}
                  <path d="M 200 200 Q 230 195 245 215 Q 255 250 240 290 Q 225 320 210 340 Q 200 350 195 330 Q 190 300 195 270 Q 200 230 200 200 Z" />
                  {/* Europe */}
                  <path d="M 360 80 Q 400 70 430 80 Q 450 95 445 115 Q 430 130 400 125 Q 370 120 360 100 Z" />
                  {/* Africa */}
                  <path d="M 380 140 Q 420 135 440 160 Q 455 200 445 240 Q 430 280 410 290 Q 390 285 380 250 Q 370 210 375 170 Z" />
                  {/* Asia */}
                  <path d="M 460 80 Q 540 65 620 80 Q 680 95 700 130 Q 710 160 690 180 Q 640 195 580 185 Q 520 175 480 150 Q 460 120 460 80 Z" />
                  {/* Australia */}
                  <path d="M 640 240 Q 690 235 720 250 Q 730 270 715 285 Q 680 295 650 285 Q 635 270 640 240 Z" />
                </g>

                {/* Weather overlay (animated storm swirls) */}
                {enabled.weather && incidents.slice(0, 4).map((inc, i) => {
                  const p = proj(inc.lat, inc.lng);
                  return (
                    <g key={`w${i}`}>
                      <circle cx={p.x} cy={p.y} r={20 + Math.sin(tick * 2 + i) * 4} fill="none" stroke={inc.color} strokeOpacity={0.3} strokeWidth={1} strokeDasharray="3 3" />
                      <circle cx={p.x} cy={p.y} r={12 + Math.sin(tick * 2 + i) * 2} fill="none" stroke={inc.color} strokeOpacity={0.2} strokeWidth={0.8} />
                    </g>
                  );
                })}

                {/* Rescue routes */}
                {enabled.routes && routes.map((r, i) => {
                  const a = proj(r.from.lat, r.from.lng);
                  const b = proj(r.to.lat, r.to.lng);
                  const mx = (a.x + b.x) / 2;
                  const my = Math.min(a.y, b.y) - 40;
                  const path = `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
                  return (
                    <g key={`r${i}`}>
                      <path d={path} fill="none" stroke={r.color} strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="4 4">
                        <animate attributeName="stroke-dashoffset" from="0" to="-16" dur="1.5s" repeatCount="indefinite" />
                      </path>
                      {/* Moving dot along path */}
                      <circle r="2.5" fill={r.color}>
                        <animateMotion dur="3s" repeatCount="indefinite" path={path} />
                      </circle>
                    </g>
                  );
                })}

                {/* Hospitals */}
                {enabled.hospitals && hospitals.map((h, i) => {
                  const p = proj(h.lat, h.lng);
                  return (
                    <g key={`h${i}`} className="cursor-pointer" onClick={() => setActive({ id: `h${i}`, type: 'Hospital', lat: h.lat, lng: h.lng, color: '#10B981', severity: 'Operational', location: h.name })}>
                      <rect x={p.x - 4} y={p.y - 4} width={8} height={8} fill="#10B981" fillOpacity={0.2} stroke="#10B981" strokeWidth={1} />
                      <circle cx={p.x} cy={p.y} r={2} fill="#10B981" />
                    </g>
                  );
                })}

                {/* Shelters */}
                {enabled.shelters && shelters.map((s, i) => {
                  const p = proj(s.lat, s.lng);
                  return (
                    <g key={`s${i}`} className="cursor-pointer" onClick={() => setActive({ id: `s${i}`, type: 'Shelter', lat: s.lat, lng: s.lng, color: '#06B6D4', severity: 'Available', location: s.name })}>
                      <polygon points={`${p.x},${p.y - 5} ${p.x + 5},${p.y + 3} ${p.x - 5},${p.y + 3}`} fill="#06B6D4" fillOpacity={0.2} stroke="#06B6D4" strokeWidth={1} />
                      <circle cx={p.x} cy={p.y} r={1.5} fill="#06B6D4" />
                    </g>
                  );
                })}

                {/* Incidents */}
                {enabled.incidents && incidents.map((inc, i) => {
                  const p = proj(inc.lat, inc.lng);
                  const pulse = 1 + Math.sin(tick * 3 + i) * 0.3;
                  return (
                    <g key={inc.id} className="cursor-pointer" onClick={() => setActive(inc)}>
                      <circle cx={p.x} cy={p.y} r={14 * pulse} fill={inc.color} fillOpacity={0.08} />
                      <circle cx={p.x} cy={p.y} r={6} fill={inc.color} fillOpacity={0.3} stroke={inc.color} strokeWidth={1.5} />
                      <circle cx={p.x} cy={p.y} r={2.5} fill={inc.color} />
                    </g>
                  );
                })}
              </svg>

              {/* Scanline effect */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" style={{ top: `${(tick * 8) % 100}%` }} />
              </div>

              {/* Tooltip */}
              <AnimatePresence>
                {active && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-3 top-3 w-56 rounded-xl glass-strong p-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ background: active.color }} />
                        <span className="font-display text-sm font-semibold text-white">{active.type}</span>
                      </div>
                      <button onClick={() => setActive(null)} className="text-white/40 hover:text-white">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 space-y-1 font-mono text-[10px]">
                      <div className="flex justify-between"><span className="text-white/40">Location</span><span className="text-white/80">{active.location}</span></div>
                      <div className="flex justify-between"><span className="text-white/40">Severity</span><span style={{ color: active.color }}>{active.severity}</span></div>
                      <div className="flex justify-between"><span className="text-white/40">Coords</span><span className="text-white/60">{active.lat.toFixed(2)}, {active.lng.toFixed(2)}</span></div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Layer controls */}
          <div className="flex flex-col gap-3">
            <div className="rounded-2xl glass p-4">
              <div className="mb-3 flex items-center gap-2">
                <Layers className="h-4 w-4 text-cyan-300" />
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/60">Map Layers</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {layers.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setEnabled((e) => ({ ...e, [l.id]: !e[l.id] }))}
                    data-cursor="hover"
                    className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-all ${
                      enabled[l.id] ? 'border-white/10 bg-white/5' : 'border-white/5 bg-transparent opacity-50'
                    }`}
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded" style={{ background: enabled[l.id] ? `${l.color}20` : 'transparent' }}>
                      <l.icon className="h-3.5 w-3.5" style={{ color: l.color }} />
                    </span>
                    <span className="text-xs text-white/80">{l.label}</span>
                    <span className="ml-auto h-3 w-5 rounded-full p-0.5 transition-colors" style={{ background: enabled[l.id] ? l.color : 'rgba(255,255,255,0.1)' }}>
                      <span className="block h-2 w-2 rounded-full bg-white transition-transform" style={{ transform: enabled[l.id] ? 'translateX(8px)' : 'translateX(0)' }} />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl glass p-4">
              <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/60">Legend</div>
              <div className="flex flex-col gap-2 text-xs">
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-red-500" /><span className="text-white/70">Critical Incident</span></div>
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /><span className="text-white/70">High Severity</span></div>
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /><span className="text-white/70">Shelter</span></div>
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-green-500" /><span className="text-white/70">Hospital</span></div>
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full border-2 border-blue-500" /><span className="text-white/70">Rescue Route</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

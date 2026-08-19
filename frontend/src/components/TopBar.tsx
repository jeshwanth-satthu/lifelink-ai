import { useEffect, useState } from 'react'

export default function TopBar() {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const istTime = time.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true })

  return (
    <header className="bg-surface-container-lowest border-b border-outline-variant flex justify-between items-center w-full px-8 h-16 z-30 sticky top-0 hidden md:flex">
      <span className="font-display-lg font-bold text-primary-fixed-dim tracking-tighter text-2xl uppercase">
        LifeLink AI
      </span>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 px-3 py-1 bg-surface-container-low border border-outline-variant rounded-sm shadow-[0_0_8px_rgba(0,220,229,0.5)] text-primary-fixed-dim">
          <div className="w-2 h-2 rounded-full bg-primary-fixed-dim animate-breath" />
          <span className="font-label-caps uppercase text-xs tracking-wider">SYSTEMS NOMINAL</span>
        </div>
        <div className="font-data-readout text-on-surface-variant text-sm">{istTime} IST</div>
      </div>
    </header>
  )
}
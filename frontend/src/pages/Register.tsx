import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../services/auth'
import { useAuthStore } from '../store/authStore'

const roles = [
  { value: 'patient', label: 'PATIENT', icon: 'person' },
  { value: 'doctor', label: 'DOCTOR', icon: 'stethoscope' },
  { value: 'ambulance_driver', label: 'AMBULANCE', icon: 'directions_car' },
  { value: 'hospital_admin', label: 'HOSPITAL ADMIN', icon: 'local_hospital' },
  { value: 'super_admin', label: 'SUPER ADMIN', icon: 'admin_panel_settings' },
]

export default function Register() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)

  const [role, setRole] = useState('patient')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!agreed) {
      setError('You must acknowledge the operational directives to proceed.')
      return
    }

    setLoading(true)
    try {
      const data = await register({ name, email, password, role, phone })
      setAuth(data.access_token, data.user)
      navigate('/dashboard')
    } catch (err: unknown) {
      const errorMsg = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
      setError(errorMsg || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid-bg-fine relative flex flex-col antialiased bg-surface-container-lowest text-on-background">
      <div className="scanlines" />

      <header className="w-full h-16 flex items-center px-4 md:px-8 justify-between border-b border-outline-variant bg-surface-container-lowest z-10 sticky top-0">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary-fixed-dim">emergency</span>
          <span className="font-display-lg text-2xl font-bold text-primary-fixed-dim tracking-tighter">LifeLink AI</span>
        </div>
        <div className="font-data-readout text-outline hidden md:block text-sm">
          SECURE CONNECTION ESTABLISHED
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 md:p-8 z-10 w-full max-w-6xl mx-auto my-auto">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-0 hud-border bg-surface-container-lowest rounded overflow-hidden">
          {/* Left Info Panel */}
          <div className="hidden lg:flex flex-col bg-surface-container border-r border-outline-variant relative overflow-hidden">
            <div className="relative z-10 p-8 flex flex-col h-full justify-between bg-gradient-to-t from-surface-container-lowest via-transparent to-transparent">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface-container-high rounded border border-outline-variant mb-6">
                  <span className="w-2 h-2 rounded-full bg-primary-fixed-dim animate-pulse" />
                  <span className="font-label-caps text-on-surface text-xs">SYSTEM ONLINE</span>
                </div>
                <h2 className="font-headline-md text-2xl font-semibold text-on-background mb-4">Join the Network.</h2>
                <p className="font-body-base text-on-surface-variant max-w-sm">
                  Register your credentials to access the LifeLink AI emergency response platform. Authorization is required for all personnel.
                </p>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 hud-border bg-surface-container-lowest/80 backdrop-blur-sm">
                  <span className="material-symbols-outlined text-primary-fixed-dim mt-0.5">verified_user</span>
                  <div>
                    <h3 className="font-label-caps text-on-background mb-1 text-xs">SECURE PROTOCOL</h3>
                    <p className="font-data-readout text-[12px] text-on-surface-variant leading-tight">
                      All transmissions are encrypted via quantum-resistant algorithms.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Registration Form */}
          <div className="p-6 md:p-8 flex flex-col justify-center bg-surface-container-lowest">
            <div className="mb-8">
              <h1 className="font-display-lg-mobile md:font-display-lg text-2xl md:text-3xl font-bold text-on-background mb-2">
                Initialize Profile
              </h1>
              <p className="font-data-readout text-on-surface-variant text-sm">Enter operative details below.</p>
            </div>

            {error && (
              <div className="mb-4 bg-error-container/20 border border-error/40 text-error text-sm rounded p-3 font-data-readout">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-3">
                <label className="font-label-caps text-on-surface-variant block text-xs">SELECT DESIGNATION</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {roles.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setRole(r.value)}
                      className={`px-4 py-3 rounded text-center transition-all duration-200 font-label-caps text-[11px] flex flex-col items-center gap-2 ${
                        role === r.value ? 'role-btn-active' : 'role-btn-inactive'
                      } ${r.value === 'government' ? 'col-span-2 md:col-span-1' : ''}`}
                    >
                      <span className="material-symbols-outlined text-[20px]">{r.icon}</span>
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="relative input-glow transition-all duration-200 hud-border bg-surface-container-high rounded flex items-center px-4 py-1">
                  <span className="material-symbols-outlined text-outline-variant mr-3">badge</span>
                  <div className="flex-1">
                    <label className="font-label-caps text-[10px] text-primary-fixed-dim uppercase tracking-widest block pt-1">
                      Full Name / Callsign
                    </label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter full name"
                      className="w-full bg-transparent border-none p-0 text-on-background font-data-readout focus:ring-0 placeholder-outline-variant h-8 outline-none"
                    />
                  </div>
                </div>

                <div className="relative input-glow transition-all duration-200 hud-border bg-surface-container-high rounded flex items-center px-4 py-1">
                  <span className="material-symbols-outlined text-outline-variant mr-3">mail</span>
                  <div className="flex-1">
                    <label className="font-label-caps text-[10px] text-primary-fixed-dim uppercase tracking-widest block pt-1">
                      Secure Email
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="operative@domain.com"
                      className="w-full bg-transparent border-none p-0 text-on-background font-data-readout focus:ring-0 placeholder-outline-variant h-8 outline-none"
                    />
                  </div>
                </div>

                <div className="relative input-glow transition-all duration-200 hud-border bg-surface-container-high rounded flex items-center px-4 py-1">
                  <span className="material-symbols-outlined text-outline-variant mr-3">call</span>
                  <div className="flex-1">
                    <label className="font-label-caps text-[10px] text-primary-fixed-dim uppercase tracking-widest block pt-1">
                      Comms Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-transparent border-none p-0 text-on-background font-data-readout focus:ring-0 placeholder-outline-variant h-8 outline-none"
                    />
                  </div>
                </div>

                <div className="relative input-glow transition-all duration-200 hud-border bg-surface-container-high rounded flex items-center px-4 py-1">
                  <span className="material-symbols-outlined text-outline-variant mr-3">key</span>
                  <div className="flex-1">
                    <label className="font-label-caps text-[10px] text-primary-fixed-dim uppercase tracking-widest block pt-1">
                      Access Key
                    </label>
                    <input
                      required
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-transparent border-none p-0 text-on-background font-data-readout focus:ring-0 placeholder-outline-variant h-8 outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-outline-variant hover:text-primary-fixed-dim focus:outline-none"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-3 mt-6">
                <div className="flex items-center h-5">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="w-4 h-4 bg-surface-container-high border-outline-variant rounded text-primary-fixed-dim focus:ring-primary-fixed-dim focus:ring-2 focus:ring-offset-0"
                  />
                </div>
                <label className="font-body-base text-sm text-on-surface-variant cursor-pointer">
                  I acknowledge and accept the{' '}
                  <span className="text-primary-fixed-dim hover:underline underline-offset-2 cursor-pointer">
                    Operational Directives
                  </span>{' '}
                  and{' '}
                  <span className="text-primary-fixed-dim hover:underline underline-offset-2 cursor-pointer">
                    Data Security Protocols
                  </span>.
                </label>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row gap-4 items-center justify-between border-t border-outline-variant mt-8">
                <Link
                  to="/login"
                  className="font-label-caps text-on-surface-variant hover:text-primary-fixed-dim transition-colors flex items-center gap-1 text-xs"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  RETURN TO LOGIN
                </Link>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto bg-primary-fixed-dim text-on-primary-fixed font-label-caps text-xs px-8 py-3 rounded flex items-center justify-center gap-2 hover:brightness-125 disabled:opacity-50 transition-all"
                >
                  {loading ? 'REGISTERING…' : 'AUTHORIZE REGISTRATION'}
                  <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
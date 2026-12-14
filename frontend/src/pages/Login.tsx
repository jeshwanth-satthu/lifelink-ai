import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { login, googleLogin, verifyMfaLogin } from '../services/auth'
import { useAuthStore } from '../store/authStore'
import { isMfaRequired } from '../types/auth'

type Step = 'credentials' | 'mfa'

const DEMO_ACCOUNTS = [
  { label: 'Patient', email: 'patient@lifelink.ai' },
  { label: 'Hospital Admin', email: 'hospital@lifelink.ai' },
  { label: 'Super Admin', email: 'admin@lifelink.ai' },
]

export default function Login() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)

  const [step, setStep] = useState<Step>('credentials')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [mfaToken, setMfaToken] = useState('')

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await login({ email, password })

      if (isMfaRequired(data)) {
        setMfaToken(data.mfa_token)
        setStep('mfa')
      } else {
        setAuth(data.access_token, data.user)
        navigate('/dashboard')
      }
    } catch (err: unknown) {
      const errorMsg = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
      setError(errorMsg || 'Authentication failed. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  async function handleMfaSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await verifyMfaLogin({ mfa_token: mfaToken, code })
      setAuth(data.access_token, data.user)
      navigate('/dashboard')
    } catch (err: unknown) {
      const errorMsg = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
      setError(errorMsg || 'Invalid or expired code. Try again.')
      setCode('')
    } finally {
      setLoading(false)
    }
  }

  function handleBackToCredentials() {
    setStep('credentials')
    setCode('')
    setMfaToken('')
    setError('')
  }

  async function handleGoogleSuccess(credentialResponse: { credential?: string }) {
    setError('')
    if (!credentialResponse.credential) {
      setError('Google sign-in failed. No credential received.')
      return
    }
    try {
      const data = await googleLogin(credentialResponse.credential)
      if (isMfaRequired(data)) {
        setMfaToken(data.mfa_token)
        setStep('mfa')
      } else {
        setAuth(data.access_token, data.user)
        navigate('/dashboard')
      }
    } catch (err: unknown) {
      const errorMsg = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
      setError(errorMsg || 'Google sign-in failed.')
    }
  }

  return (
    <div className="bg-surface-container-lowest text-on-surface font-body-base min-h-screen flex items-center justify-center relative overflow-hidden bg-grid-pattern">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary-fixed-dim/5 rounded-full blur-[100px] pointer-events-none" />

      <main className="relative z-10 w-full max-w-md px-4 md:px-0">
        <div className="bg-surface-container-low border border-outline-variant rounded p-8 shadow-[0_0_20px_rgba(0,0,0,0.5)] relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary-fixed-dim to-transparent opacity-50" />

          <div className="flex justify-between items-start mb-8 border-b border-outline-variant pb-4">
            <div>
              <h1 className="font-headline-md text-2xl font-semibold text-primary-fixed-dim tracking-tight">
                LifeLink AI
              </h1>
              <p className="font-data-readout text-on-surface-variant mt-1 text-[10px]">
                {step === 'credentials' ? 'SECURE NODE: AUTH-01' : 'SECURE NODE: AUTH-02 / MFA'}
              </p>
            </div>
            <div className="flex items-center gap-2 bg-surface-container-highest px-3 py-1 rounded border border-outline-variant/50">
              <div className="w-2 h-2 rounded-full bg-primary-fixed-dim animate-breath shadow-[0_0_6px_rgba(0,220,229,0.8)]" />
              <span className="font-data-readout text-primary-fixed-dim tracking-widest text-[11px]">LIVE</span>
            </div>
          </div>

          {error && (
            <div className="mb-6 bg-error-container/20 border border-error/40 text-error text-sm rounded p-3 font-data-readout">
              {error}
            </div>
          )}

          {step === 'credentials' && (
            <>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="font-label-caps text-on-surface-variant mb-2 block flex items-center gap-2 text-xs tracking-wider" htmlFor="email">
                    <span className="material-symbols-outlined text-[16px]">person</span>
                    OPERATOR ID / EMAIL
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@lifelink.ai"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded py-3 px-4 font-body-base text-on-surface focus:outline-none focus:border-primary-fixed-dim focus:ring-1 focus:ring-primary-fixed-dim focus:shadow-[inset_0_0_8px_rgba(0,220,229,0.1)] transition-all placeholder:text-on-surface-variant/50"
                  />
                </div>

                <div>
                  <label className="font-label-caps text-on-surface-variant mb-2 block flex items-center gap-2 text-xs tracking-wider" htmlFor="password">
                    <span className="material-symbols-outlined text-[16px]">lock</span>
                    PASSWORD
                  </label>
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded py-3 px-4 font-body-base text-on-surface focus:outline-none focus:border-primary-fixed-dim focus:ring-1 focus:ring-primary-fixed-dim focus:shadow-[inset_0_0_8px_rgba(0,220,229,0.1)] transition-all placeholder:text-on-surface-variant/50"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary-fixed-dim text-on-primary-fixed font-label-caps py-4 rounded hover:brightness-110 active:scale-[0.98] disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-4 text-xs tracking-wider"
                >
                  <span className="material-symbols-outlined text-[18px]">login</span>
                  {loading ? 'AUTHENTICATING…' : 'AUTHENTICATE'}
                </button>
              </form>

              <div className="my-6 flex items-center gap-3">
                <div className="flex-1 h-px bg-outline-variant" />
                <span className="font-label-caps text-on-surface-variant text-[10px] tracking-wider">OR</span>
                <div className="flex-1 h-px bg-outline-variant" />
              </div>

              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError('Google sign-in failed.')}
                  theme="filled_black"
                  shape="rectangular"
                  size="large"
                  width="320"
                />
              </div>

              <div className="mt-6 pt-5 border-t border-outline-variant">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-label-caps text-[10px] text-on-surface-variant tracking-wider">
                    DEMO ACCOUNTS (PASS: password123)
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DEMO_ACCOUNTS.map((acc) => (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={() => {
                        setEmail(acc.email)
                        setPassword('password123')
                        setError('')
                      }}
                      className={`px-2 py-1 rounded text-[10px] font-data-readout border transition-colors cursor-pointer ${
                        email === acc.email
                          ? 'bg-primary-fixed-dim/20 border-primary-fixed-dim text-primary-fixed-dim'
                          : 'bg-surface-container-lowest border-outline-variant text-on-surface-variant hover:border-primary-fixed-dim/60 hover:text-on-surface'
                      }`}
                    >
                      {acc.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-outline-variant text-center">
                <Link
                  to="/register"
                  className="font-data-readout text-on-surface-variant hover:text-primary-fixed-dim transition-colors text-xs uppercase tracking-wider"
                >
                  Register New Account →
                </Link>
              </div>
            </>
          )}

          {step === 'mfa' && (
            <>
              <p className="font-data-readout text-on-surface-variant text-xs mb-6 leading-relaxed">
                Enter the 6-digit code from your authenticator app to complete verification.
              </p>

              <form onSubmit={handleMfaSubmit} className="space-y-6">
                <div>
                  <label className="font-label-caps text-on-surface-variant mb-2 block flex items-center gap-2 text-xs tracking-wider" htmlFor="code">
                    <span className="material-symbols-outlined text-[16px]">shield</span>
                    VERIFICATION CODE
                  </label>
                  <input
                    id="code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    autoFocus
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded py-3 px-4 font-data-readout text-on-surface text-center text-2xl tracking-[0.5em] focus:outline-none focus:border-primary-fixed-dim focus:ring-1 focus:ring-primary-fixed-dim focus:shadow-[inset_0_0_8px_rgba(0,220,229,0.1)] transition-all placeholder:text-on-surface-variant/30"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || code.length !== 6}
                  className="w-full bg-primary-fixed-dim text-on-primary-fixed font-label-caps py-4 rounded hover:brightness-110 active:scale-[0.98] disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-4 text-xs tracking-wider"
                >
                  <span className="material-symbols-outlined text-[18px]">verified_user</span>
                  {loading ? 'VERIFYING…' : 'VERIFY & CONTINUE'}
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-outline-variant text-center">
                <button
                  onClick={handleBackToCredentials}
                  className="font-data-readout text-on-surface-variant hover:text-primary-fixed-dim transition-colors text-xs uppercase tracking-wider"
                >
                  ← Back to Login
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
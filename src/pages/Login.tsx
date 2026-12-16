import { useState } from 'react'
import { useAuth } from '../lib/AuthContext'
import { BrandLogo } from '../components/BrandLogo'

export function Login() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const result = mode === 'in' ? await signIn(email, password) : await signUp(email, password, displayName || 'Fighter')
    setBusy(false)
    if (result.error) setError(result.error)
  }

  return (
    <div className="flex-1 flex flex-col bg-[#0B0C0B]">
      <div className="bg-[#F2F3F1] px-6 pt-16 pb-10 text-center">
        <div className="w-12 h-12 rounded-full bg-[#141714] text-white flex items-center justify-center mx-auto mb-5 shadow-md">
          <BrandLogo className="w-7 h-7" />
        </div>
        <h1 className="text-3xl font-light tracking-tight text-[#141714]">HitOff</h1>
        <p className="text-[#8E928C] text-xs mt-1.5 tracking-wide uppercase">
          12-Week Home Muay Thai & Strength
        </p>
      </div>

      {/* Curved White Tab Seam */}
      <div className="flex justify-center bg-[#0B0C0B]">
        <div className="w-14 h-[18px] bg-[#F2F3F1] rounded-b-[14px] flex items-center justify-center">
          <svg className="w-3.5 h-3.5 text-[#141714]/70 -mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 15l-6-6-6 6" />
          </svg>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center px-6 py-8">
        <form onSubmit={submit} className="flex flex-col gap-3">
          {mode === 'up' && (
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name (e.g. Alex)"
              className="bg-white/[0.04] border border-white/10 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#B4D654]"
            />
          )}
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="Email"
            required
            className="bg-white/[0.04] border border-white/10 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#B4D654]"
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="Password"
            required
            minLength={6}
            className="bg-white/[0.04] border border-white/10 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-white/30 outline-none focus:border-[#B4D654]"
          />
          {error && <div className="text-rose-400 text-xs px-1">{error}</div>}
          <button
            disabled={busy}
            className="bg-[#B4D654] hover:bg-[#c3e268] text-[#141714] font-semibold text-sm rounded-full px-4 py-3.5 mt-2 disabled:opacity-50 transition-colors"
          >
            {mode === 'in' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <button
          onClick={() => setMode(mode === 'in' ? 'up' : 'in')}
          className="text-white/45 hover:text-white/75 mt-6 text-xs transition-colors"
        >
          {mode === 'in' ? 'New here? Create an account' : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  )
}

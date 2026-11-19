'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { Eye, EyeOff, LogIn, Zap } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Login failed')
      } else {
        toast.success(`Welcome back, ${data.user.name}`)
        router.push('/dashboard')
        router.refresh()
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#05070c] p-4 text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-[-10%] h-[32rem] w-[32rem] rounded-full bg-lime-300/10 blur-[120px]" />
        <div className="absolute -right-32 bottom-[-20%] h-[28rem] w-[28rem] rounded-full bg-cyan-400/10 blur-[110px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.05)_1px,transparent_1px)] bg-[size:56px_56px]" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-lime-300/40 bg-lime-300/10">
            <Zap size={24} className="text-lime-300" />
          </div>
          <h1 className="text-2xl font-semibold text-white">WorkProof</h1>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-slate-500">
            Show the work · name the skills
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#070a12]/90 p-6 shadow-2xl backdrop-blur">
          <h2 className="text-xl font-semibold text-white">Welcome back</h2>
          <p className="mt-1 text-sm text-slate-400">Your journal has been waiting.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-slate-300">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                className="w-full rounded-xl border border-white/10 bg-[#0b0f18] px-4 py-3 text-[15px] text-white outline-none transition-all placeholder:text-slate-600 focus:border-lime-300/60 focus:ring-1 focus:ring-lime-300/30"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-slate-300">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-white/10 bg-[#0b0f18] px-4 py-3 pr-12 text-[15px] text-white outline-none transition-all focus:border-lime-300/60 focus:ring-1 focus:ring-lime-300/30"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 py-3 text-[15px] font-semibold text-[#0b1200] transition-colors hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#0b1200]/30 border-t-[#0b1200]" />
              ) : (
                <>
                  <LogIn size={18} />
                  Sign in
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            New here?{' '}
            <Link href="/register" className="font-medium text-lime-300 hover:text-lime-200">
              Open a journal
            </Link>
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.05] p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/80">
            Reviewing this project?
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            The demo journal opens with two weeks of sample entries, a skill map and a live streak —
            no account needed.
          </p>
          <Link
            href="/demo"
            className="mt-3 inline-flex items-center gap-2 rounded-xl border border-cyan-300/40 px-3.5 py-2 text-sm font-medium text-cyan-100 transition-colors hover:bg-cyan-300/10"
          >
            Preview the demo journal →
          </Link>
        </div>

        <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-slate-600">
          Work · proof · skills
        </p>
      </div>
    </div>
  )
}

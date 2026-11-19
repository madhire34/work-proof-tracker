'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  UserRound,
  X,
  Zap,
} from 'lucide-react'

// A small, honest sample of what a journal looks like.
const SAMPLE_ENTRIES = [
  { title: 'Shipped the auth flow', skills: ['React', 'JWT', 'Testing'] },
  { title: 'Solved 12 graph problems', skills: ['Graphs', 'DP'] },
  { title: 'Finished DDIA, chapter 5', skills: ['System Design'] },
]

const PASSWORD_RULES = [
  { key: 'length', label: '8+ characters', test: (v: string) => v.length >= 8 },
  { key: 'letter', label: 'one letter', test: (v: string) => /[a-zA-Z]/.test(v) },
  { key: 'number', label: 'one number', test: (v: string) => /\d/.test(v) },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type FormState = { name: string; email: string; password: string; confirm: string }
type FieldErrors = Partial<Record<keyof FormState | 'commitment', string>>

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState<FormState>({ name: '', email: '', password: '', confirm: '' })
  const [commitment, setCommitment] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)

  const passedRules = useMemo(
    () => PASSWORD_RULES.filter((rule) => rule.test(form.password)).length,
    [form.password]
  )
  const confirmMatches = form.confirm.length > 0 && form.password === form.confirm

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: undefined }))
    if (formError) setFormError(null)
  }

  function validate(): FieldErrors {
    const next: FieldErrors = {}
    if (form.name.trim().length < 2) next.name = 'Enter the name you go by.'
    if (!EMAIL_PATTERN.test(form.email.trim())) next.email = 'That address looks incomplete.'
    if (passedRules < PASSWORD_RULES.length)
      next.password = 'Needs 8+ characters with a letter and a number.'
    if (form.confirm !== form.password) next.confirm = 'The two passwords differ.'
    if (!commitment) next.commitment = 'Confirm the commitment to continue.'
    return next
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        if (res.status === 409) {
          setFieldErrors({ email: 'This address already has a journal. Sign in instead.' })
        } else {
          setFormError(data.error || 'Could not create the account. Try again.')
        }
        return
      }

      toast.success('Journal opened. Your first entry is waiting.')
      router.push('/dashboard')
      router.refresh()
    } catch {
      setFormError('Network hiccup — your details are still here. Try once more.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05070c] text-slate-100">
      {/* Ambient field */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-[-10%] h-[32rem] w-[32rem] rounded-full bg-lime-300/10 blur-[120px]" />
        <div className="absolute -right-32 bottom-[-20%] h-[28rem] w-[28rem] rounded-full bg-cyan-400/10 blur-[110px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.05)_1px,transparent_1px)] bg-[size:56px_56px]" />
      </div>

      <div className="relative mx-auto grid min-h-screen w-full max-w-6xl lg:grid-cols-[1.02fr_1fr]">
        {/* ── Ledger side ─────────────────────────────────────────── */}
        <aside className="hidden flex-col justify-between px-12 py-12 lg:flex">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-lime-300/40 bg-lime-300/10">
              <Zap size={18} className="text-lime-300" />
            </span>
            <div className="leading-tight">
              <p className="font-mono text-[13px] uppercase tracking-[0.22em] text-lime-300">
                WorkProof
              </p>
              <p className="text-[11px] text-slate-500">the work ledger</p>
            </div>
          </div>

          <div className="max-w-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-slate-500">
              work · proof · skills
            </p>
            <h1 className="mt-5 text-[2.6rem] font-semibold leading-[1.05] tracking-tight text-white">
              Show the work.
              <span className="block text-lime-300">Keep the skills.</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              WorkProof is a running record of what you shipped and what you learned.
              Upload the proof, name the skills, move on with your day.
            </p>

            {/* Sample journal */}
            <div className="mt-10 rounded-2xl border border-white/5 bg-white/[0.02] p-5">
              <div className="space-y-3.5">
                {SAMPLE_ENTRIES.map((entry, index) => (
                  <div key={entry.title} className="flex items-start gap-3">
                    <span className="pt-0.5 font-mono text-[9px] tabular-nums text-slate-600">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] text-slate-200">{entry.title}</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {entry.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded border border-lime-300/20 bg-lime-300/[0.07] px-1.5 py-0.5 font-mono text-[9px] text-lime-200/80"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                    <Check size={13} className="mt-0.5 shrink-0 text-lime-300/70" />
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
                  3 entries — 6 skills named
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-lime-300/80">
                  streak 003
                </p>
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-6 border-t border-white/5 pt-6">
            {[
              ['01', 'proof / entry'],
              ['00', 'hour quotas'],
              ['12', 'skills max / entry'],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="font-mono text-2xl tabular-nums text-white">{value}</dt>
                <dd className="mt-1 text-[11px] uppercase tracking-[0.18em] text-slate-500">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
        </aside>

        {/* ── Form side ───────────────────────────────────────────── */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-8 lg:border-l lg:border-white/5 lg:bg-[#070a12]/60">
          <div className="w-full max-w-[27rem]">
            {/* Compact brand for small screens */}
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-lime-300/40 bg-lime-300/10">
                <Zap size={16} className="text-lime-300" />
              </span>
              <div className="leading-tight">
                <p className="font-mono text-[12px] uppercase tracking-[0.22em] text-lime-300">
                  WorkProof
                </p>
                <p className="text-[11px] text-slate-500">the work ledger</p>
              </div>
            </div>

            <header className="mb-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-slate-500">
                New journal
              </p>
              <h2 className="mt-2 text-[1.9rem] font-semibold tracking-tight text-white">
                Open your journal
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Under a minute. Your first entry can be today&apos;s.
              </p>
            </header>

            {formError && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
              >
                <X size={16} className="mt-0.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-7">
              <fieldset className="space-y-4">
                <legend className="mb-1 font-mono text-[10px] uppercase tracking-[0.24em] text-slate-500">
                  01 — identity
                </legend>

                <Field
                  id="name"
                  label="Full name"
                  hint="Appears on your journal and proof cards."
                  icon={<UserRound size={15} />}
                  error={fieldErrors.name}
                >
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.name)}
                    className="w-full bg-transparent text-[15px] text-white outline-none"
                  />
                </Field>

                <Field
                  id="email"
                  label="Email address"
                  hint="Used only for signing in. Never shown on your journal."
                  icon={<Mail size={15} />}
                  error={fieldErrors.email}
                >
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.email)}
                    className="w-full bg-transparent text-[15px] text-white outline-none"
                  />
                </Field>
              </fieldset>

              <fieldset className="space-y-4">
                <legend className="mb-1 font-mono text-[10px] uppercase tracking-[0.24em] text-slate-500">
                  02 — security
                </legend>

                <Field
                  id="password"
                  label="Password"
                  icon={<Lock size={15} />}
                  error={fieldErrors.password}
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      className="text-slate-500 transition-colors hover:text-slate-200"
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  }
                >
                  <input
                    id="password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) => update('password', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.password)}
                    className="w-full bg-transparent text-[15px] text-white outline-none"
                  />
                </Field>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pl-1">
                  {PASSWORD_RULES.map((rule) => {
                    const met = rule.test(form.password)
                    return (
                      <span
                        key={rule.key}
                        className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                          met ? 'text-lime-300' : 'text-slate-500'
                        }`}
                      >
                        <span
                          className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                            met ? 'border-lime-300/60 bg-lime-300/15' : 'border-slate-600'
                          }`}
                        >
                          {met && <Check size={9} strokeWidth={3} />}
                        </span>
                        {rule.label}
                      </span>
                    )
                  })}
                </div>

                <Field
                  id="confirm"
                  label="Confirm password"
                  icon={<ShieldCheck size={15} />}
                  error={fieldErrors.confirm}
                  trailing={
                    confirmMatches ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-lime-300">
                        <Check size={12} /> match
                      </span>
                    ) : null
                  }
                >
                  <input
                    id="confirm"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={(e) => update('confirm', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.confirm)}
                    className="w-full bg-transparent text-[15px] text-white outline-none"
                  />
                </Field>
              </fieldset>

              <fieldset>
                <legend className="mb-3 font-mono text-[10px] uppercase tracking-[0.24em] text-slate-500">
                  03 — commitment
                </legend>
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3.5 transition-colors ${
                    commitment
                      ? 'border-lime-300/40 bg-lime-300/[0.06]'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={commitment}
                    onChange={(e) => {
                      setCommitment(e.target.checked)
                      if (fieldErrors.commitment)
                        setFieldErrors((prev) => ({ ...prev, commitment: undefined }))
                    }}
                    className="mt-0.5 h-4 w-4 accent-lime-300"
                  />
                  <span className="text-[13px] leading-relaxed text-slate-300">
                    I&apos;ll log real work — and name the skills I learned from it.
                  </span>
                </label>
                {fieldErrors.commitment && (
                  <p className="mt-2 pl-1 text-[12px] text-rose-300" role="alert">
                    {fieldErrors.commitment}
                  </p>
                )}
              </fieldset>

              <button
                type="submit"
                disabled={loading}
                className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-lime-300 px-5 py-3.5 text-[15px] font-semibold text-[#0b1200] transition-all hover:bg-lime-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-200/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#0b1200]/30 border-t-[#0b1200]" />
                    Opening journal
                  </>
                ) : (
                  <>
                    Open my journal
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 flex items-center justify-between border-t border-white/5 pt-5">
              <p className="text-[13px] text-slate-500">
                Already keeping a journal?{' '}
                <Link
                  href="/login"
                  className="font-medium text-lime-300 transition-colors hover:text-lime-200"
                >
                  Sign in
                </Link>
              </p>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-600">
                v1.1
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function Field({
  id,
  label,
  hint,
  icon,
  trailing,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  icon: React.ReactNode
  trailing?: React.ReactNode
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-slate-300"
      >
        <span className="text-slate-500">{icon}</span>
        {label}
      </label>
      <div
        className={`flex items-center gap-3 rounded-xl border bg-[#0b0f18] px-3.5 py-3 transition-all focus-within:border-lime-300/60 focus-within:ring-1 focus-within:ring-lime-300/30 ${
          error ? 'border-rose-500/50' : 'border-white/10'
        }`}
      >
        {children}
        {trailing}
      </div>
      {error ? (
        <p className="mt-1.5 pl-1 text-[12px] text-rose-300" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 pl-1 text-[11px] text-slate-500">{hint}</p>
      ) : null}
    </div>
  )
}

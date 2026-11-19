'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Calendar, LayoutDashboard, LogOut, Menu, Trophy, X, Zap } from 'lucide-react'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Journal', icon: LayoutDashboard },
  { href: '/history', label: 'History', icon: Calendar },
  { href: '/milestones', label: 'Badges', icon: Trophy },
]

export default function Navbar({ userName }: { userName: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    toast.success('Journal closed. See you tomorrow.')
    router.push('/login')
    router.refresh()
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-white">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-lime-300/30 bg-lime-300/10">
            <Zap size={16} className="text-lime-300" />
          </div>
          <span className="hidden sm:block">WorkProof</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                pathname === href
                  ? 'border border-lime-300/25 bg-lime-300/10 text-lime-200'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-400 sm:block">
            Hey, <span className="font-medium text-white">{userName}</span>
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="hidden items-center gap-2 text-sm text-slate-400 transition-colors hover:text-rose-300 md:flex"
          >
            <LogOut size={16} />
            Logout
          </button>
          <button
            type="button"
            className="text-slate-400 hover:text-white md:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-800 bg-slate-950 px-4 pb-4 md:hidden">
          <div className="space-y-1 pt-3">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  pathname === href
                    ? 'bg-lime-300/10 text-lime-200'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition-all hover:bg-rose-500/10 hover:text-rose-300"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}

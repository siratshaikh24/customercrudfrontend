import { useMemo, useState } from 'react'
import { NavLink } from 'react-router-dom'

const linkBase =
  'rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/30'

function NavItem({ to, label, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        [
          linkBase,
          isActive
            ? 'bg-slate-950 text-[#fbf7ef] shadow-sm'
            : 'text-slate-800 hover:bg-slate-950/5 hover:text-slate-950',
        ].join(' ')
      }
      end={to === '/'}
    >
      {label}
    </NavLink>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)

  const links = useMemo(
    () => [
      { to: '/', label: 'Welcome' },
      { to: '/add', label: 'Add' },
      { to: '/display', label: 'Display' },
      { to: '/update', label: 'Update' },
      { to: '/delete', label: 'Delete' },
      { to: '/search', label: 'Search' },
    ],
    [],
  )

  return (
    <header className="sticky top-0 z-30 border-b border-slate-900/10 bg-[#fbf7ef]/75 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-amber-300/80 via-sky-300/60 to-emerald-300/60 ring-1 ring-slate-900/10 shadow-[0_14px_40px_-26px_rgba(15,23,42,0.75)]">
            <span className="text-xs font-extrabold tracking-wide text-slate-950">
              CRUD
            </span>
          </div>
          <div>
            <p className="text-sm font-extrabold text-slate-950">
              Customer Console
            </p>
            <p className="text-xs text-slate-600">
              React Router + Axios + Tailwind
            </p>
          </div>
        </div>

        {/* desktop nav */}
        <nav className="hidden items-center gap-2 md:flex">
          {links.map((l) => (
            <NavItem key={l.to} to={l.to} label={l.label} onClick={() => setOpen(false)} />
          ))}
        </nav>

        {/* mobile menu button */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-xl border border-slate-900/10 bg-white/65 px-3 py-2 text-sm text-slate-950 shadow-sm hover:bg-white md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">Toggle navigation</span>
          <span className="font-semibold">{open ? 'Close' : 'Menu'}</span>
        </button>
      </div>

      {/* mobile nav */}
      {open ? (
        <div
          id="mobile-nav"
          className="border-t border-slate-900/10 bg-[#fbf7ef]/85 px-4 py-3 md:hidden"
        >
          <nav className="mx-auto flex w-full max-w-6xl flex-col gap-2">
            {links.map((l) => (
              <NavItem
                key={l.to}
                to={l.to}
                label={l.label}
                onClick={() => setOpen(false)}
              />
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  )
}


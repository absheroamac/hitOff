import { NavLink } from 'react-router-dom'

export function BottomNav() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center gap-1 flex-1 py-2.5 text-[11px] font-medium tracking-wide transition-colors ${
      isActive ? 'text-[#B4D654]' : 'text-white/40 hover:text-white/70'
    }`

  return (
    <nav className="sticky bottom-0 left-0 right-0 bg-[#0B0C0B]/95 backdrop-blur-xl border-t border-white/[0.08] flex px-3 pb-[env(safe-area-inset-bottom)] z-40">
      <NavLink to="/" end className={linkClass}>
        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
        </svg>
        Today
      </NavLink>
      <NavLink to="/plan" className={linkClass}>
        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="17" rx="3" />
          <path d="M8 2v4M16 2v4M3 10h18" />
        </svg>
        Plan
      </NavLink>
      <NavLink to="/stats" className={linkClass}>
        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20V14M10 20V8M16 20V11M22 20V4" />
        </svg>
        Stats
      </NavLink>
      <NavLink to="/profile" className={linkClass}>
        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
        Profile
      </NavLink>
    </nav>
  )
}

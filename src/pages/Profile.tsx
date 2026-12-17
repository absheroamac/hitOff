import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { useCompletions } from '../lib/useCompletions'
import { useTrainingStore, dayKey } from '../lib/useTrainingStore'
import { buildSchedule, DEFAULT_EID_DATE, DEFAULT_RAMADAN_START } from '../lib/schedule'
import { xpFor, levelFor, streakDays } from '../lib/gamify'
import { SAFETY_NOTE } from '../data/program'

export function Profile() {
  const { user, signOut } = useAuth()
  const { completions } = useCompletions()
  const store = useTrainingStore()
  const navigate = useNavigate()

  if (!user) return null
  const xp = xpFor(completions, user.id)
  const calendarSlots = buildSchedule(store.settings.ramadanStartDate, store.settings.eidDate)
  const badDayDates = calendarSlots
    .filter((s) => store.dayOverrides[dayKey(s.week.weekNumber, s.day.id)] === 'bad_day')
    .map((s) => s.dateStr)
  const displayName = user.user_metadata?.display_name ?? 'Fighter'
  const initials = displayName.slice(0, 2).toUpperCase()

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-[#0B0C0B]">
      {/* LIGHT TOP EDITORIAL CANVAS */}
      <div className="bg-[#F2F3F1] text-[#141714]">
        <header className="bg-white rounded-b-[26px] px-5 py-3.5 shadow-[0_4px_20px_rgba(20,23,20,0.04)] flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="text-sm font-medium text-[#141714]/60 hover:text-[#141714]"
          >
            ← Today
          </button>
          <span className="text-[16px] font-medium tracking-tight text-[#141714]">Profile</span>
          <span className="w-10" />
        </header>

        <div className="px-4 pt-5 pb-5">
          <div className="bg-white rounded-[28px] p-5 shadow-[0_14px_36px_rgba(20,23,20,0.06)] border border-black/[0.04]">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#141714] text-white flex items-center justify-center text-base font-medium tracking-wider shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-medium text-[#141714] truncate">{displayName}</h1>
                <div className="text-xs text-[#8E928C] truncate">{user.email}</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-black/[0.06] text-center">
              <div>
                <div className="text-2xl font-extralight text-[#141714] tabular-nums">{levelFor(xp)}</div>
                <div className="text-[11px] text-[#8E928C]">Level</div>
              </div>
              <div>
                <div className="text-2xl font-extralight text-[#141714] tabular-nums">{xp}</div>
                <div className="text-[11px] text-[#8E928C]">XP</div>
              </div>
              <div>
                <div className="text-2xl font-extralight text-[#6F8E16] tabular-nums">
                  {streakDays(completions, user.id, badDayDates)}d
                </div>
                <div className="text-[11px] text-[#8E928C]">Streak</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Curved White Tab Seam */}
      <div className="flex justify-center bg-[#0B0C0B]">
        <div className="w-14 h-[18px] bg-[#F2F3F1] rounded-b-[14px] flex items-center justify-center">
          <svg className="w-3.5 h-3.5 text-[#141714]/70 -mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 15l-6-6-6 6" />
          </svg>
        </div>
      </div>

      {/* DARK SHEET */}
      <div className="flex-1 px-5 pt-4 pb-8 space-y-4">
        {/* Ramadan Block Settings */}
        <div className="rounded-[24px] bg-[#14180F] border border-[#2C361B] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs uppercase tracking-widest text-[#D4EC8A] font-medium">
              Ramadan Block
            </div>
            <button
              onClick={() =>
                store.updateSettings({
                  ramadanStartDate: DEFAULT_RAMADAN_START,
                  eidDate: DEFAULT_EID_DATE,
                })
              }
              className="text-[11px] text-white/45 hover:text-white transition-colors"
            >
              Reset defaults
            </button>
          </div>
          <p className="text-xs text-white/55 leading-relaxed">
            Adjust based on moon sighting. Train after iftar once food has settled; stop if dizzy, faint, or a headache starts.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] text-white/45 block mb-1">Ramadan start</label>
              <input
                type="date"
                value={store.settings.ramadanStartDate}
                onChange={(e) => store.updateSettings({ ramadanStartDate: e.target.value })}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white outline-none focus:border-[#B4D654]"
              />
            </div>
            <div>
              <label className="text-[11px] text-white/45 block mb-1">Eid rest day</label>
              <input
                type="date"
                value={store.settings.eidDate}
                onChange={(e) => store.updateSettings({ eidDate: e.target.value })}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white outline-none focus:border-[#B4D654]"
              />
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate('/stats')}
          className="w-full surface rounded-[22px] px-4 py-3.5 flex items-center justify-between hover:border-white/15 transition-colors"
        >
          <span className="text-sm font-normal text-white">Statistics & Logs</span>
          <span className="w-7 h-7 rounded-full border border-white/15 bg-white/[0.05] flex items-center justify-center text-white/70 text-xs">
            ›
          </span>
        </button>

        <div className="rounded-[22px] bg-rose-500/10 border border-rose-500/20 px-4 py-3 text-[11px] text-rose-200/80 leading-relaxed">
          <strong className="text-rose-300 font-medium">Safety:</strong> {SAFETY_NOTE}
        </div>

        <button
          onClick={() => signOut()}
          className="w-full border border-white/15 hover:border-white/30 text-white/70 hover:text-white rounded-full px-4 py-3 text-sm font-medium transition-colors"
        >
          Sign out
        </button>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { useCompletions } from '../lib/useCompletions'
import { useProfiles } from '../lib/useProfiles'
import { useTrainingStore, dayKey } from '../lib/useTrainingStore'
import { buildSchedule } from '../lib/schedule'
import { xpFor, levelFor, streakDays, modeCounts } from '../lib/gamify'
import { BADGES } from '../data/badges'
import { PROGRESSION_NOTE } from '../data/program'

export function Stats() {
  const { user } = useAuth()
  const { completions } = useCompletions()
  const profiles = useProfiles()
  const store = useTrainingStore()
  const navigate = useNavigate()

  const myName = user?.user_metadata?.display_name ?? 'You'
  const partners = profiles.filter((p) => p.id !== user?.id)
  const people = user ? [{ id: user.id, display_name: myName }, ...partners] : []
  const [selectedId, setSelectedId] = useState<string | null>(null)

  if (!user) return null
  const mine = modeCounts(completions, user.id)
  const calendarSlots = buildSchedule(store.settings.ramadanStartDate, store.settings.eidDate)
  const badDayDates = calendarSlots
    .filter((s) => store.dayOverrides[dayKey(s.week.weekNumber, s.day.id)] === 'bad_day')
    .map((s) => s.dateStr)
  const activeId = selectedId ?? user.id
  const activePerson = people.find((p) => p.id === activeId) ?? people[0]
  const earnedCount = BADGES.filter((b) => activePerson && b.check(completions, activePerson.id)).length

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
          <span className="text-[16px] font-medium tracking-tight text-[#141714]">Stats & Logs</span>
          <span className="text-xs text-[#8E928C] tabular-nums">{earnedCount}/{BADGES.length}</span>
        </header>

        {/* Elevated White Summary Card */}
        <div className="px-4 pt-4 pb-5">
          <div className="bg-white rounded-[28px] p-5 shadow-[0_14px_36px_rgba(20,23,20,0.06)] border border-black/[0.04]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-[#8E928C] mb-1">Completed blocks</div>
                <div className="text-[40px] leading-none font-extralight tracking-tight text-[#141714] tabular-nums">
                  {mine.total}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-[#8E928C] mb-1">Push-up max</div>
                <div className="text-[28px] leading-none font-light text-[#141714] tabular-nums">
                  {store.latestPushupMax !== null ? store.latestPushupMax : '—'}
                </div>
                {store.dailyPushupTarget !== null && (
                  <div className="text-[11px] text-[#6F8E16] mt-1 font-medium">
                    50% target: {store.dailyPushupTarget}
                  </div>
                )}
              </div>
            </div>

            {/* Solo vs Team ratio bar */}
            <div className="mt-4 pt-3.5 border-t border-black/[0.06]">
              <div className="flex items-center justify-between text-[11px] text-[#8E928C] mb-1.5">
                <span>Solo · {mine.solo}</span>
                <span>Team · {mine.team}</span>
              </div>
              <div className="h-1.5 bg-[#E9ECE7] rounded-full overflow-hidden flex">
                <div
                  className="h-full bg-[#141714]"
                  style={{ width: mine.total ? `${(mine.solo / mine.total) * 100}%` : '50%' }}
                />
                <div
                  className="h-full bg-[#A3C639]"
                  style={{ width: mine.total ? `${(mine.team / mine.total) * 100}%` : '50%' }}
                />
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
      <div className="flex-1 px-5 pt-4 pb-8 space-y-6">
        {/* Progress Logs */}
        <section>
          <h2 className="text-white/45 text-xs uppercase tracking-widest font-medium mb-3">
            Weekly Checks & Max Tests
          </h2>
          <div className="rounded-[24px] bg-[#14180F] border border-[#2C361B] p-4 space-y-3">
            {store.pushupMaxLogs.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {store.pushupMaxLogs.map((l) => (
                  <span key={`me-${l.date}`} className="text-[11px] bg-white/[0.05] border border-white/[0.08] rounded-full px-3 py-1 text-white/80 tabular-nums">
                    {myName} · {l.date} · <strong className="text-[#D4EC8A] font-medium">{l.max}</strong>
                  </span>
                ))}
              </div>
            )}

            {store.partnerPushupMaxLogs.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {store.partnerPushupMaxLogs.map((l) => (
                  <span key={`partner-${l.date}`} className="text-[11px] bg-white/[0.05] border border-white/[0.08] rounded-full px-3 py-1 text-white/80 tabular-nums">
                    {partners[0]?.display_name ?? 'Partner'} · {l.date} · <strong className="text-sky-300 font-medium">{l.max}</strong>
                  </span>
                ))}
              </div>
            )}

            <div>
              <div className="text-xs text-white/50 mb-2">Weight & Wide-Sit Heel Distance</div>
              {store.weeklyCheckLogs.length === 0 ? (
                <div className="text-xs text-white/30">No Sunday checks logged yet.</div>
              ) : (
                <div className="space-y-1.5">
                  {store.weeklyCheckLogs.map((w) => (
                    <div key={w.date} className="flex items-center justify-between text-xs bg-white/[0.04] rounded-xl px-3 py-2">
                      <span className="text-white/55 tabular-nums">{w.date}</span>
                      <span className="text-white/90 tabular-nums">
                        {w.weightKg !== undefined ? `${w.weightKg} kg` : '—'} ·{' '}
                        {w.heelDistanceCm !== undefined ? `${w.heelDistanceCm} cm` : '—'}
                        {w.videoFilmed ? ' · Filmed' : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="text-[11px] text-white/45 border-t border-white/[0.08] pt-2.5 leading-relaxed">
              <span className="text-[#D4EC8A]">Progression:</span> {PROGRESSION_NOTE}
            </div>
          </div>
        </section>

        {/* Head to Head */}
        <section>
          <h2 className="text-white/45 text-xs uppercase tracking-widest font-medium mb-3">Partners</h2>
          <div className="flex flex-col gap-2.5">
            {people.map((p) => {
              const isMe = p.id === user.id
              const pxp = xpFor(completions, p.id)
              const pCounts = modeCounts(completions, p.id)
              return (
                <div key={p.id} className="surface rounded-[22px] p-3.5 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-white/[0.08] border border-white/10 flex items-center justify-center text-sm font-medium text-white/85 shrink-0">
                    {p.display_name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">
                      {p.display_name}
                      {isMe && <span className="text-white/35 font-normal"> (you)</span>}
                    </div>
                    <div className="text-white/45 text-xs tabular-nums">
                      Lv.{levelFor(pxp)} · {pCounts.solo} solo · {pCounts.team} team
                    </div>
                  </div>
                  <div className="text-[#D4EC8A] text-sm font-light tabular-nums">
                    {streakDays(completions, p.id, isMe ? badDayDates : [])}d
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Badges */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-white/45 text-xs uppercase tracking-widest font-medium">Milestones</h2>
            {people.length > 1 && (
              <div className="pill-toggle rounded-full flex p-0.5">
                {people.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                      activeId === p.id ? 'bg-[#B4D654] text-[#141714]' : 'text-white/50'
                    }`}
                  >
                    {p.id === user.id ? 'You' : p.display_name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {BADGES.map((b) => {
              const earned = activePerson ? b.check(completions, activePerson.id) : false
              return (
                <div
                  key={b.id}
                  className={`rounded-[22px] p-3 flex flex-col items-center text-center gap-1.5 border transition-all ${
                    earned
                      ? 'bg-white/[0.045] border-white/[0.12]'
                      : 'bg-white/[0.02] border-white/[0.05]'
                  }`}
                >
                  <div className="w-16 h-16 flex items-center justify-center">
                    <img
                      src={b.imageUrl}
                      alt={b.title}
                      loading="lazy"
                      className={`w-full h-full object-contain transition-all ${
                        earned ? '' : 'grayscale opacity-30'
                      }`}
                    />
                  </div>
                  <div className={`text-[11px] font-medium leading-tight ${earned ? 'text-white' : 'text-white/40'}`}>
                    {b.title}
                  </div>
                  <div className="text-white/35 text-[9.5px] leading-snug">{b.description}</div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}

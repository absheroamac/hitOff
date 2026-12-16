import { Link, useNavigate, useParams } from 'react-router-dom'
import { PROGRAM } from '../data/program'
import { useCompletions } from '../lib/useCompletions'
import { useAuth } from '../lib/AuthContext'
import { useTrainingStore, dayKey } from '../lib/useTrainingStore'
import { weekProgress } from '../lib/progress'
import { getSlotForWeekDay, toLocalDateStr } from '../lib/schedule'

export function WeekPage() {
  const { weekNumber } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { completions } = useCompletions()
  const store = useTrainingStore()
  const week = PROGRAM.find((w) => w.weekNumber === Number(weekNumber))

  if (!week) return <div className="p-6 text-white/60">Week not found.</div>

  const today = toLocalDateStr(new Date())
  const weekPct = Math.round(
    weekProgress(week.weekNumber, completions, user?.id, store.dayOverrides) * 100,
  )

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-[#0B0C0B]">
      {/* Light Editorial Top Canvas */}
      <div className="bg-[#F2F3F1] text-[#141714]">
        <header className="bg-white rounded-b-[26px] px-5 py-3.5 shadow-[0_4px_20px_rgba(20,23,20,0.04)] flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="text-sm font-medium text-[#141714]/60 hover:text-[#141714] transition-colors"
          >
            ← Back
          </button>
          <span className="text-[16px] font-medium tracking-tight text-[#141714]">{week.label}</span>
          <Link
            to="/plan"
            className="text-xs font-medium text-[#141714]/55 hover:text-[#141714] transition-colors"
          >
            Plan
          </Link>
        </header>

        <div className="px-4 pt-4 pb-5">
          <div className="bg-white rounded-[26px] p-5 shadow-[0_12px_32px_rgba(20,23,20,0.05)] border border-black/[0.04] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-widest text-[#8E928C] font-medium mb-1">
                {week.isRamadan ? 'Ramadan Block' : `Phase ${week.phase}`}
              </div>
              <h1 className="text-lg font-medium tracking-tight text-[#141714] leading-snug">
                {week.phaseTitle}
              </h1>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[34px] leading-none font-extralight tracking-tight text-[#141714] tabular-nums">
                {weekPct}
                <span className="text-base text-[#8E928C] ml-0.5">%</span>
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

      {/* Modern 2-Column Glowing Bento Grid */}
      <div className="flex-1 px-5 pt-4 pb-8">
        <div className="grid grid-cols-2 gap-3">
          {week.days.map((d, idx) => {
            const slot = getSlotForWeekDay(
              week.weekNumber,
              d.id,
              store.settings.ramadanStartDate,
              store.settings.eidDate,
            )
            const activeDay = slot?.isEid ? slot.day : d
            const ov = store.dayOverrides[dayKey(week.weekNumber, d.id)]
            const done = activeDay.tasks.filter((t) =>
              completions.some(
                (c) =>
                  c.week_number === week.weekNumber &&
                  c.day_id === activeDay.id &&
                  c.task_id === t.id &&
                  c.user_id === user?.id,
              ),
            ).length
            const total = activeDay.tasks.length
            const complete = ov === 'bad_day' || (total > 0 && done >= total)
            const isToday = slot?.dateStr === today
            const isSunday = idx === week.days.length - 1
            const displayLevel = ov === 'very_light' ? 'Very light' : activeDay.level
            const displayMins = ov === 'very_light' ? 10 : activeDay.totalMinutes
            const dayNum = slot ? Number(slot.dateStr.slice(8)) : activeDay.dayNumber

            return (
              <Link
                key={d.id}
                to={`/week/${week.weekNumber}/day/${d.id}`}
                className={`relative overflow-hidden rounded-[24px] p-4 flex flex-col justify-between transition-all active:scale-[0.98] ${
                  isSunday ? 'col-span-2 min-h-[124px]' : 'min-h-[172px]'
                } ${
                  complete || isToday
                    ? 'bg-[#14180F] border border-[#2C361B]'
                    : 'bg-white/[0.035] border border-white/[0.07] hover:border-white/15'
                }`}
              >
                {/* Organic Luminous Glow for Complete / Today */}
                {(complete || isToday) && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: complete
                        ? 'radial-gradient(100% 90% at 50% 110%, rgba(180,214,84,0.34) 0%, rgba(20,24,15,0) 72%)'
                        : 'radial-gradient(100% 90% at 50% 110%, rgba(180,214,84,0.16) 0%, rgba(20,24,15,0) 72%)',
                    }}
                  />
                )}

                <div className="relative z-10 flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={`text-[28px] leading-none font-extralight tabular-nums tracking-tight ${
                          complete ? 'text-[#D4EC8A]' : 'text-white'
                        }`}
                      >
                        {dayNum}
                      </span>
                      <span className="text-xs lowercase text-white/45">{activeDay.dayName}</span>
                    </div>
                    <div className="text-[11px] text-white/40 mt-1 tabular-nums">
                      {ov === 'bad_day'
                        ? 'Bad day'
                        : `${done}/${total}${displayMins > 0 ? ` · ${displayMins}m` : ''}`}
                    </div>
                  </div>

                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 ${
                      complete
                        ? 'bg-[#B4D654] text-[#141714] font-semibold'
                        : 'border border-white/15 bg-white/[0.06] text-white/75'
                    }`}
                  >
                    {complete ? '✓' : '›'}
                  </span>
                </div>

                <div className="relative z-10 mt-4">
                  <div className="text-[10px] uppercase tracking-wider text-[#D4EC8A]/80 font-medium mb-1">
                    {displayLevel}
                    {isToday ? ' · Today' : ''}
                  </div>
                  <div className="text-[13px] font-normal text-white/90 leading-snug line-clamp-2">
                    {activeDay.title}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}

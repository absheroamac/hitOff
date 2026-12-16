import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PROGRAM } from '../data/program'
import { useAuth } from '../lib/AuthContext'
import { useCompletions } from '../lib/useCompletions'
import { useTrainingStore, dayKey } from '../lib/useTrainingStore'
import { weekProgress } from '../lib/progress'
import { buildSchedule, formatShortDate, toLocalDateStr, type CalendarSlot } from '../lib/schedule'
import { BrandLogo } from '../components/BrandLogo'

interface MonthBucket {
  key: string // YYYY-MM
  shortLabel: string
  fullLabel: string
  slots: CalendarSlot[]
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export function PlanPage() {
  const { user } = useAuth()
  const { completions, loading } = useCompletions()
  const store = useTrainingStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'calendar' | 'weeks'>('calendar')

  const today = toLocalDateStr(new Date())
  const calendarSlots = useMemo(
    () => buildSchedule(store.settings.ramadanStartDate, store.settings.eidDate),
    [store.settings.ramadanStartDate, store.settings.eidDate],
  )

  const months = useMemo<MonthBucket[]>(() => {
    const map = new Map<string, MonthBucket>()
    for (const s of calendarSlots) {
      const ym = s.dateStr.slice(0, 7)
      if (!map.has(ym)) {
        const [y, m] = ym.split('-').map(Number)
        const name = MONTH_NAMES[m - 1]
        map.set(ym, {
          key: ym,
          shortLabel: name.slice(0, 3),
          fullLabel: `${name} ${y}`,
          slots: [],
        })
      }
      map.get(ym)!.slots.push(s)
    }
    return Array.from(map.values())
  }, [calendarSlots])

  const defaultMonth = months.find((m) => m.key === today.slice(0, 7))?.key ?? months[0]?.key ?? '2026-12'
  const [activeMonthKey, setActiveMonthKey] = useState<string>(defaultMonth)
  const [selectedDate, setSelectedDate] = useState<string>(
    calendarSlots.find((s) => s.dateStr === today)?.dateStr ?? calendarSlots[0]?.dateStr ?? '2026-12-21',
  )

  if (!user) return null

  const activeMonth = months.find((m) => m.key === activeMonthKey) ?? months[0]
  const selectedSlot = calendarSlots.find((s) => s.dateStr === selectedDate) ?? activeMonth.slots[0]

  // Pad leading empty weekday cells (Mon=0 .. Sun=6) for proper calendar alignment
  const firstDateParts = activeMonth.slots[0].dateStr.split('-').map(Number)
  const firstJsDay = new Date(firstDateParts[0], firstDateParts[1] - 1, firstDateParts[2]).getDay()
  const leadingBlanks = (firstJsDay + 6) % 7

  const fullCount = calendarSlots.filter((s) => {
    const ov = store.dayOverrides[dayKey(s.week.weekNumber, s.day.id)]
    if (ov === 'bad_day') return false
    if (s.day.tasks.length === 0) return false
    const done = s.day.tasks.filter((t) =>
      completions.some(
        (c) =>
          c.week_number === s.week.weekNumber &&
          c.day_id === s.day.id &&
          c.task_id === t.id &&
          c.user_id === user.id,
      ),
    ).length
    return done >= s.day.tasks.length
  }).length

  const badCount = calendarSlots.filter(
    (s) => store.dayOverrides[dayKey(s.week.weekNumber, s.day.id)] === 'bad_day',
  ).length

  const hasRamadanInMonth = activeMonth.slots.some((s) => s.week.isRamadan)

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-[#0B0C0B]">
      {/* LIGHT TOP EDITORIAL CANVAS */}
      <div className="bg-[#F2F3F1] text-[#141714]">
        <header className="bg-white rounded-b-[26px] px-5 py-3.5 shadow-[0_4px_20px_rgba(20,23,20,0.04)] flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="w-8 h-8 flex items-center justify-center text-[#141714]"
            aria-label="Home"
          >
            <BrandLogo className="w-7 h-7" />
          </button>
          <span className="text-[16px] font-medium tracking-tight text-[#141714]">119-Day Plan</span>
          <span className="text-xs text-[#8E928C] tabular-nums">{fullCount + badCount}/119</span>
        </header>

        <div className="px-4 pt-4 pb-5">
          <div className="bg-white rounded-[26px] p-4 shadow-[0_12px_32px_rgba(20,23,20,0.05)] border border-black/[0.04]">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[11px] uppercase tracking-widest text-[#8E928C] font-medium">
                  21 Dec 2026 – 18 Apr 2027
                </div>
                <div className="text-sm font-medium text-[#141714] mt-0.5 tabular-nums">
                  {fullCount} full · {badCount} bad days
                </div>
              </div>
              <div className="pill-toggle-light rounded-full flex p-0.5">
                <button
                  onClick={() => setTab('calendar')}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                    tab === 'calendar' ? 'bg-[#141714] text-white' : 'text-[#141714]/55'
                  }`}
                >
                  Calendar
                </button>
                <button
                  onClick={() => setTab('weeks')}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                    tab === 'weeks' ? 'bg-[#141714] text-white' : 'text-[#141714]/55'
                  }`}
                >
                  Weeks
                </button>
              </div>
            </div>

            {/* Clean Month Switcher Pills (Calendar Mode) */}
            {tab === 'calendar' && (
              <div className="flex items-center gap-1.5 pt-2 border-t border-black/[0.05]">
                {months.map((m) => {
                  const active = m.key === activeMonth.key
                  return (
                    <button
                      key={m.key}
                      onClick={() => {
                        setActiveMonthKey(m.key)
                        setSelectedDate(m.slots[0].dateStr)
                      }}
                      className={`flex-1 py-1.5 rounded-full text-xs font-medium transition-all ${
                        active
                          ? 'bg-[#A3C639]/25 text-[#435906] font-semibold'
                          : 'text-[#8E928C] hover:text-[#141714]'
                      }`}
                    >
                      {m.shortLabel}
                    </button>
                  )
                })}
              </div>
            )}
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

      {/* DARK EDITORIAL BODY */}
      <div className="flex-1 px-5 pt-4 pb-8">
        {tab === 'calendar' ? (
          <div className="space-y-4">
            {/* Month Heading & Clean Legend */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-lg font-normal text-white tracking-tight truncate">
                  {activeMonth.fullLabel}
                </h2>
                {hasRamadanInMonth && (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/20 shrink-0">
                    Ramadan
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2.5 text-[10px] text-white/45 shrink-0">
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B4D654]" /> Full
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Bad
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400/70" /> Miss
                </span>
              </div>
            </div>

            {/* Airy Minimalist Month Calendar Card */}
            <div className="rounded-[26px] bg-white/[0.03] border border-white/[0.07] p-4">
              <div className="grid grid-cols-7 gap-1 mb-3 text-center text-[10px] uppercase tracking-widest text-white/30 font-medium">
                <span>M</span>
                <span>T</span>
                <span>W</span>
                <span>T</span>
                <span>F</span>
                <span>S</span>
                <span>S</span>
              </div>

              <div className="grid grid-cols-7 gap-y-2 gap-x-1">
                {Array.from({ length: leadingBlanks }).map((_, i) => (
                  <div key={`blank-${i}`} />
                ))}

                {activeMonth.slots.map((s) => {
                  const k = dayKey(s.week.weekNumber, s.day.id)
                  const ov = store.dayOverrides[k]
                  const totalTasks = s.day.tasks.length
                  const doneTasks = s.day.tasks.filter((t) =>
                    completions.some(
                      (c) =>
                        c.week_number === s.week.weekNumber &&
                        c.day_id === s.day.id &&
                        c.task_id === t.id &&
                        c.user_id === user.id,
                    ),
                  ).length

                  const isFull = totalTasks > 0 && doneTasks >= totalTasks
                  const isBad = ov === 'bad_day'
                  const isPast = s.dateStr < today
                  const isToday = s.dateStr === today
                  const isSelected = s.dateStr === selectedDate

                  const dotColor = isFull
                    ? 'bg-[#B4D654]'
                    : isBad
                    ? 'bg-amber-400'
                    : s.day.type === 'rest'
                    ? 'bg-transparent'
                    : isPast
                    ? 'bg-rose-400/70'
                    : s.week.isRamadan
                    ? 'bg-amber-300/35'
                    : 'bg-white/15'

                  return (
                    <button
                      key={s.dateStr}
                      onClick={() => setSelectedDate(s.dateStr)}
                      className={`h-11 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all ${
                        isSelected
                          ? 'bg-[#14180F] border border-[#B4D654]/55 text-white shadow-[0_0_18px_rgba(180,214,84,0.18)]'
                          : isToday
                          ? 'bg-white/[0.08] text-white'
                          : 'hover:bg-white/[0.04] text-white/75'
                      }`}
                    >
                      <span
                        className={`text-[15px] leading-none font-light tabular-nums ${
                          s.day.type === 'rest' ? 'text-white/30' : isFull ? 'text-[#D4EC8A]' : ''
                        }`}
                      >
                        {Number(s.dateStr.slice(8))}
                      </span>
                      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Selected Day Preview Card */}
            {selectedSlot && (
              <Link
                to={`/week/${selectedSlot.week.weekNumber}/day/${selectedSlot.day.id}`}
                className="relative overflow-hidden block rounded-[26px] p-4 bg-[#14180F] border border-[#2C361B] active:scale-[0.99] transition-transform"
              >
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(95% 110% at 85% 100%, rgba(180,214,84,0.22) 0%, rgba(20,24,15,0) 70%)',
                  }}
                />
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[11px] uppercase tracking-widest text-[#D4EC8A] font-medium mb-1">
                      {formatShortDate(selectedSlot.dateStr)} · {selectedSlot.week.label}
                    </div>
                    <div className="text-base font-normal text-white truncate">
                      {selectedSlot.day.title}
                    </div>
                    <div className="text-xs text-white/50 mt-0.5">
                      {selectedSlot.day.level}
                      {selectedSlot.day.totalMinutes > 0 ? ` · ${selectedSlot.day.totalMinutes} min` : ''}
                      {selectedSlot.isEid ? ' · Eid Rest Day' : ''}
                    </div>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-[#B4D654] text-[#141714] flex items-center justify-center font-semibold text-sm shrink-0">
                    ›
                  </span>
                </div>
              </Link>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {PROGRAM.map((w) => {
              const pct = loading
                ? 0
                : weekProgress(w.weekNumber, completions, user.id, store.dayOverrides) * 100
              const complete = pct >= 100
              return (
                <Link
                  key={w.weekNumber}
                  to={`/week/${w.weekNumber}`}
                  className={`flex items-center gap-3.5 rounded-[24px] px-4 py-3.5 transition-all ${
                    complete
                      ? 'bg-[#14180F] border border-[#2C361B]'
                      : 'bg-white/[0.04] border border-white/[0.08] hover:border-white/15'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-medium text-xs shrink-0 ${
                      complete
                        ? 'bg-[#B4D654] text-[#141714] font-semibold'
                        : w.isRamadan
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-white/[0.07] text-white/80'
                    }`}
                  >
                    {complete ? '✓' : w.isRamadan ? `R${w.weekNumber - 100}` : w.weekNumber}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-normal text-white truncate">
                      {w.label} · {w.phaseTitle}
                    </div>
                    <div className="h-[3px] bg-white/10 rounded-full mt-2 overflow-hidden">
                      <div className="h-full bg-[#B4D654] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <div className="text-white/40 text-xs w-9 text-right tabular-nums">
                    {Math.round(pct)}%
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

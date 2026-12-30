import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCompletions } from '../lib/useCompletions'
import { useAuth } from '../lib/AuthContext'
import { streakDays } from '../lib/gamify'
import { useTrainingStore, dayKey } from '../lib/useTrainingStore'
import { buildSchedule, formatShortDate, getDueSlot, getSlotForDate, toLocalDateStr, type CalendarSlot } from '../lib/schedule'
import { VERY_LIGHT_FALLBACK } from '../data/program'
import { computeBodyRecovery } from '../lib/bodyRecovery'
import { BrandLogo } from '../components/BrandLogo'
import { BodyFigureSvg, BodyHeatmapModal } from '../components/BodyHeatmap'

export function Dashboard() {
  const { user } = useAuth()
  const { completions, loading } = useCompletions()
  const store = useTrainingStore()
  const [bodyExpanded, setBodyExpanded] = useState(false)

  if (!user) return null

  const today = toLocalDateStr(new Date())
  const { slot: todaySlot, status: planStatus } = getSlotForDate(
    today,
    store.settings.ramadanStartDate,
    store.settings.eidDate,
  )
  const calendarSlots = buildSchedule(store.settings.ramadanStartDate, store.settings.eidDate)

  const badDayDates = calendarSlots
    .filter((s) => store.dayOverrides[dayKey(s.week.weekNumber, s.day.id)] === 'bad_day')
    .map((s) => s.dateStr)

  const streak = streakDays(completions, user.id, badDayDates)

  const overrideOf = (s: CalendarSlot) => store.dayOverrides[dayKey(s.week.weekNumber, s.day.id)]
  const tasksOf = (s: CalendarSlot) => (overrideOf(s) === 'very_light' ? VERY_LIGHT_FALLBACK.tasks : s.day.tasks)
  const ticksOf = (s: CalendarSlot) => {
    const ids = new Set(tasksOf(s).map((t) => t.id))
    return completions.filter(
      (c) => c.user_id === user.id && c.week_number === s.week.weekNumber && c.day_id === s.day.id && ids.has(c.task_id),
    )
  }
  // A missed session waits here until it's finished.
  const session = loading
    ? todaySlot
    : getDueSlot(
        calendarSlots,
        today,
        (s) => overrideOf(s) === 'bad_day' || ticksOf(s).length >= tasksOf(s).length,
        (s) => ticksOf(s).some((c) => toLocalDateStr(new Date(c.completed_at)) === today),
      )
  const waitingSince = planStatus === 'active' && session.dateStr < today ? session.dateStr : null

  const sessionOverride = overrideOf(session)
  const todayMinutes = sessionOverride === 'very_light' ? 10 : session.day.totalMinutes
  const todayLevel = sessionOverride === 'very_light' ? 'Very light' : session.day.level
  const todayDoneTasks = ticksOf(session).length

  const bodyRegions = computeBodyRecovery(
    completions,
    user.id,
    session.day.type,
    session.day.title,
    store.dayOverrides,
  )
  const avgRecoveryPct = Math.round(
    bodyRegions.reduce((sum, r) => sum + r.recoveryPct, 0) / bodyRegions.length,
  )
  const activeFatigueZones = bodyRegions.filter((r) => r.fatigue > 0.08).length

  const completedDaysCount = calendarSlots.filter((s) => {
    const ov = store.dayOverrides[dayKey(s.week.weekNumber, s.day.id)]
    if (ov === 'bad_day') return true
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

  const latestWeight = [...store.weeklyCheckLogs].reverse().find((l) => l.weightKg !== undefined)?.weightKg ?? null
  const latestHeel = [...store.weeklyCheckLogs].reverse().find((l) => l.heelDistanceCm !== undefined)?.heelDistanceCm ?? null

  const intensityLevel =
    todayLevel === 'Hard' ? 4 : todayLevel === 'Medium' ? 3 : todayLevel === 'Light' ? 2 : todayLevel === 'Very light' ? 1 : 0
  const streakDots = streak >= 14 ? 4 : streak >= 7 ? 3 : streak >= 3 ? 2 : streak >= 1 ? 1 : 0
  const pushupDots =
    store.dailyPushupTarget === null ? 0 : store.dailyPushupTarget >= 15 ? 4 : store.dailyPushupTarget >= 10 ? 3 : store.dailyPushupTarget >= 5 ? 2 : 1
  const bodyDots =
    latestWeight !== null || latestHeel !== null
      ? Math.min(4, Math.max(1, store.weeklyCheckLogs.length))
      : completedDaysCount >= 30
        ? 4
        : completedDaysCount >= 14
          ? 3
          : completedDaysCount >= 5
            ? 2
            : completedDaysCount >= 1
              ? 1
              : 0

  const topMetrics = [
    {
      value: String(streak),
      label: streak === 1 ? 'day streak' : 'days streak',
      dots: streakDots,
      accent: streak > 0,
      to: '/plan',
    },
    {
      value: String(todayMinutes),
      label: 'min today',
      dots: intensityLevel,
      accent: false,
      to: `/week/${session.week.weekNumber}/day/${session.day.id}`,
    },
    {
      value: store.dailyPushupTarget !== null ? String(store.dailyPushupTarget) : '—',
      label: store.dailyPushupTarget !== null ? 'reps / set' : 'push-up max',
      dots: pushupDots,
      accent: store.dailyPushupTarget !== null,
      to: '/stats',
    },
    {
      value: latestWeight !== null ? String(latestWeight) : latestHeel !== null ? String(latestHeel) : String(completedDaysCount),
      label: latestWeight !== null ? 'weight kg' : latestHeel !== null ? 'heel cm' : 'days done',
      dots: bodyDots,
      accent: completedDaysCount > 0 || latestWeight !== null,
      to: '/stats',
    },
  ]

  const weekDaysDone = todaySlot.week.days.filter((d) => {
    const ov = store.dayOverrides[dayKey(todaySlot.week.weekNumber, d.id)]
    if (ov === 'bad_day') return true
    if (d.tasks.length === 0) return false
    const done = d.tasks.filter((t) =>
      completions.some(
        (c) =>
          c.week_number === todaySlot.week.weekNumber &&
          c.day_id === d.id &&
          c.task_id === t.id &&
          c.user_id === user.id,
      ),
    ).length
    return done >= d.tasks.length
  }).length

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-[#0B0C0B]">
      {/* TOP LIGHT EDITORIAL CANVAS */}
      <div className="bg-[#F2F3F1] text-[#141714] relative">
        {/* Floating White Top Bar with HitOff BrandLogo */}
        <header className="bg-white rounded-b-[26px] px-5 py-3.5 shadow-[0_4px_20px_rgba(20,23,20,0.04)] flex items-center justify-between relative z-20">
          <Link to="/" className="w-8 h-8 flex items-center justify-center text-[#141714]">
            <BrandLogo className="w-7 h-7" />
          </Link>
          <span className="text-[17px] font-medium tracking-tight text-[#141714]">Dashboard</span>
          <Link
            to="/profile"
            aria-label="Profile and settings"
            className="w-8 h-8 flex flex-col items-end justify-center gap-[5px] hover:opacity-70 transition-opacity"
          >
            <span className="w-5 h-[1.5px] bg-[#141714] rounded-full" />
            <span className="w-4 h-[1.5px] bg-[#141714] rounded-full" />
          </Link>
        </header>

        {/* Interactive Scaled Upper-Body 3D Figure + 2x2 Metrics Grid */}
        <div className="px-5 pt-1 relative flex items-center justify-between min-h-[228px]">
          <button
            onClick={() => setBodyExpanded(true)}
            aria-label="Expand 3D muscle recovery map"
            className="w-[46%] h-[232px] -ml-2 relative z-0 flex items-center justify-center group cursor-pointer overflow-hidden"
            style={{
              maskImage: 'linear-gradient(to bottom, black 72%, transparent 98%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 72%, transparent 98%)',
            }}
          >
            <BodyFigureSvg regions={bodyRegions} upperBodyOnly showHalo={false} />
            <span className="absolute bottom-7 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-sm border border-black/[0.06] text-[9px] font-medium text-[#141714]/75 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xs">
              {activeFatigueZones > 0 ? `${activeFatigueZones} zones active` : 'Inspect body'}
            </span>
          </button>

          <div className="w-[54%] grid grid-cols-2 gap-x-4 gap-y-5 pl-1 pb-4 relative z-10">
            {topMetrics.map((m) => (
              <Link
                key={m.label}
                to={m.to}
                className="flex items-start gap-2.5 group"
              >
                <div>
                  <div
                    className={`text-[34px] leading-[0.95] font-extralight tracking-[-0.03em] tabular-nums transition-colors ${m.value === '—' ? 'text-[#979A95]' : 'text-[#141714]'
                      }`}
                  >
                    {m.value}
                  </div>
                  <div className="text-[11px] lowercase text-[#979A95] mt-1.5 font-normal whitespace-nowrap">
                    {m.label}
                  </div>
                </div>

                {/* 4 vertical architectural level dots */}
                <div className="flex flex-col gap-[5px] pt-1">
                  {[4, 3, 2, 1].map((threshold) => (
                    <span
                      key={threshold}
                      className={`w-[3.5px] h-[3.5px] rounded-full ${m.dots >= threshold
                          ? m.accent
                            ? 'bg-[#8DB222]'
                            : 'bg-[#141714]'
                          : 'bg-[#D2D4CF]'
                        }`}
                    />
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Elevated White Card Overlapping 3D Body */}
        <div className="px-4 pb-5 -mt-6 relative z-10">
          <div className="bg-white rounded-[28px] px-5 py-5 shadow-[0_14px_36px_rgba(20,23,20,0.06)] border border-black/[0.04]">
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => setBodyExpanded(true)}
                className="flex-1 min-w-0 text-left group"
              >
                <div className="text-[13px] text-[#8E928C] font-normal mb-1.5 truncate">
                  {planStatus === 'before'
                    ? `Recovery · starts ${formatShortDate(todaySlot.dateStr)}`
                    : 'Recovery today'}
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-[44px] leading-none font-light tracking-[-0.03em] text-[#141714] tabular-nums">
                    {avgRecoveryPct}
                  </span>
                  <span className="text-[20px] font-light text-[#8E928C]">%</span>
                </div>

                <svg className="w-[132px] h-8 mt-3 overflow-visible" viewBox="0 0 132 32" fill="none">
                  <defs>
                    <linearGradient id="sparkFill" x1="0" y1="6" x2="0" y2="32" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#141714" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#141714" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M2 24 C 18 24, 24 15, 42 18 C 58 21, 66 24, 82 14 C 95 6, 108 12, 124 7 L 124 32 L 2 32 Z"
                    fill="url(#sparkFill)"
                  />
                  <path
                    d="M2 24 C 18 24, 24 15, 42 18 C 58 21, 66 24, 82 14 C 95 6, 108 12, 124 7"
                    stroke="#141714"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <circle cx="124" cy="7" r="3.2" fill="#ffffff" stroke="#141714" strokeWidth="1.7" />
                </svg>
              </button>

              {/* Clean Start Today CTA */}
              <Link
                to={`/week/${session.week.weekNumber}/day/${session.day.id}`}
                aria-label="Start today's session"
                className="flex flex-col items-end justify-between gap-3 shrink-0 group"
              >
                <span className="text-[11px] font-medium text-[#8E928C] group-hover:text-[#141714] transition-colors">
                  {todayLevel} · {todayMinutes}m
                </span>
                <div className="flex items-center gap-2.5 bg-[#141714] text-white pl-4 pr-2 py-2 rounded-full shadow-[0_8px_20px_rgba(20,23,20,0.18)] group-hover:scale-[1.02] active:scale-95 transition-transform">
                  <span className="text-xs font-medium tracking-tight">
                    {todayDoneTasks > 0 ? 'Continue' : 'Start'}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-[#B4D654] text-[#141714] flex items-center justify-center">
                    <svg className="w-3 h-3 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* SIGNATURE CURVED NOTCH SEAM + DARK SECTION */}
      <div className="bg-[#0B0C0B] flex-1 flex flex-col">
        <div className="flex justify-center">
          <Link
            to="/plan"
            aria-label="Open 119-day calendar"
            className="w-14 h-[18px] bg-[#F2F3F1] rounded-b-[14px] flex items-center justify-center hover:opacity-90 transition-opacity"
          >
            <svg className="w-3.5 h-3.5 text-[#141714]/70 -mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 15l-6-6-6 6" />
            </svg>
          </Link>
        </div>

        <div className="px-5 pt-3 pb-7 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[21px] font-normal tracking-tight text-white">Program</h2>
            <Link to="/plan" className="text-xs text-white/45 hover:text-white/80 transition-colors shrink-0">
              119d Plan ›
            </Link>
          </div>

          <div className="flex gap-3.5 overflow-x-auto pb-3 -mx-5 px-5">
            {/* Card 1: PRIMARY HERO — Today's Session (Vibrant Olive-Lime) */}
            <Link
              to={`/week/${session.week.weekNumber}/day/${session.day.id}`}
              className="relative overflow-hidden rounded-[26px] p-4 w-[184px] h-[224px] shrink-0 flex flex-col justify-between bg-[#14180F] border border-[#3B4C20] shadow-[0_12px_30px_rgba(163,198,57,0.12)] active:scale-[0.98] transition-transform"
            >
              <svg className="absolute inset-x-0 bottom-0 w-full h-[155px] pointer-events-none" viewBox="0 0 180 160" fill="none">
                <defs>
                  <filter id="glow1" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="16" />
                  </filter>
                  <linearGradient id="limeWave" x1="20" y1="30" x2="150" y2="155" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#D6F08A" stopOpacity="0.95" />
                    <stop offset="55%" stopColor="#9BBF38" stopOpacity="0.78" />
                    <stop offset="100%" stopColor="#425517" stopOpacity="0.22" />
                  </linearGradient>
                </defs>
                <path
                  d="M42 155 C 12 128, 18 65, 65 44 C 102 28, 128 36, 126 52 C 123 70, 88 64, 96 86 C 104 108, 148 92, 162 122 C 170 140, 158 155, 140 155 Z"
                  fill="url(#limeWave)"
                  filter="url(#glow1)"
                />
              </svg>

              <div className="relative z-10 flex items-start justify-between gap-2">
                <div>
                  <div className="text-[15px] font-medium text-white leading-snug">Today’s Session</div>
                  <div className="text-[13px] text-white/55 mt-0.5 tabular-nums">
                    {todayDoneTasks}/{tasksOf(session).length}
                  </div>
                </div>
                <span className="w-8 h-8 rounded-full bg-[#B4D654] text-[#141714] font-semibold flex items-center justify-center text-xs shrink-0">
                  ›
                </span>
              </div>

              <div className="relative z-10">
                <div className="text-[11px] uppercase tracking-wider text-[#DDF29C] font-medium mb-1">
                  {todayLevel} · {todayMinutes}m
                </div>
                <div className="text-xs text-white/90 font-normal line-clamp-2 leading-relaxed">
                  {session.day.title}
                </div>
                {waitingSince && todayDoneTasks < tasksOf(session).length && (
                  <div className="text-[11px] text-white/55 mt-1">Waiting since {formatShortDate(waitingSince)}</div>
                )}
              </div>
            </Link>

            {/* Card 2: SECONDARY — Current Week (Cool Obsidian Slate) */}
            <Link
              to={`/week/${todaySlot.week.weekNumber}`}
              className="relative overflow-hidden rounded-[26px] p-4 w-[166px] h-[224px] shrink-0 flex flex-col justify-between bg-[#141518] border border-white/[0.08] active:scale-[0.98] transition-transform"
            >
              <svg className="absolute inset-x-0 bottom-0 w-full h-[155px] pointer-events-none" viewBox="0 0 180 160" fill="none">
                <defs>
                  <filter id="glow2" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="16" />
                  </filter>
                  <radialGradient id="slateCrown" cx="50%" cy="62%" r="55%">
                    <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.42" />
                    <stop offset="60%" stopColor="#64748B" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#1E293B" stopOpacity="0.05" />
                  </radialGradient>
                </defs>
                <path
                  d="M28 155 C 24 115, 38 78, 52 72 C 66 66, 70 86, 76 80 C 83 72, 84 42, 92 42 C 100 42, 101 72, 108 80 C 114 86, 118 66, 132 72 C 146 78, 160 115, 152 155 Z"
                  fill="url(#slateCrown)"
                  filter="url(#glow2)"
                />
              </svg>

              <div className="relative z-10 flex items-start justify-between gap-2">
                <div>
                  <div className="text-[15px] font-normal text-white/90 leading-snug">{todaySlot.week.label}</div>
                  <div className="text-[13px] text-white/45 mt-0.5 tabular-nums">{weekDaysDone}/7</div>
                </div>
                <span className="w-8 h-8 rounded-full border border-white/15 bg-white/[0.06] flex items-center justify-center text-white/75 text-xs shrink-0">
                  ›
                </span>
              </div>

              <div className="relative z-10">
                <div className="text-[11px] uppercase tracking-wider text-slate-300/75 font-medium mb-1">
                  {todaySlot.week.isRamadan ? 'Ramadan Block' : `Phase ${todaySlot.week.phase}`}
                </div>
                <div className="text-xs text-white/75 font-normal line-clamp-2 leading-relaxed">
                  {todaySlot.week.phaseTitle}
                </div>
              </div>
            </Link>

            {/* Card 3: SECONDARY — Body Map (Warm Smoked Charcoal & Sand) */}
            <button
              onClick={() => setBodyExpanded(true)}
              className="relative overflow-hidden rounded-[26px] p-4 w-[166px] h-[224px] shrink-0 flex flex-col justify-between bg-[#171513] border border-white/[0.08] active:scale-[0.98] transition-transform text-left"
            >
              <svg className="absolute inset-x-0 bottom-0 w-full h-[155px] pointer-events-none" viewBox="0 0 180 160" fill="none">
                <defs>
                  <filter id="glow3" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="17" />
                  </filter>
                </defs>
                <circle cx="90" cy="112" r="52" fill="#D4B886" fillOpacity="0.32" filter="url(#glow3)" />
              </svg>

              <div className="relative z-10 flex items-start justify-between gap-2 w-full">
                <div>
                  <div className="text-[15px] font-normal text-white/90 leading-snug">Body Map</div>
                  <div className="text-[13px] text-white/45 mt-0.5 tabular-nums">
                    {avgRecoveryPct}% fresh
                  </div>
                </div>
                <span className="w-8 h-8 rounded-full border border-white/15 bg-white/[0.06] flex items-center justify-center text-white/75 text-xs shrink-0">
                  ›
                </span>
              </div>

              <div className="relative z-10">
                <div className="text-[11px] uppercase tracking-wider text-amber-200/75 font-medium mb-1">
                  Recovery
                </div>
                <div className="text-xs text-white/75 font-normal line-clamp-2 leading-relaxed">
                  {activeFatigueZones > 0
                    ? `${activeFatigueZones} muscle zones recovering`
                    : 'All zones recovered'}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {bodyExpanded && (
        <BodyHeatmapModal regions={bodyRegions} onClose={() => setBodyExpanded(false)} />
      )}
    </div>
  )
}

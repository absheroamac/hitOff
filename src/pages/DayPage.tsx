import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { COMBO_LEGEND, PROGRAM, SAFETY_NOTE, VERY_LIGHT_FALLBACK } from '../data/program'
import { useCompletions } from '../lib/useCompletions'
import { useAuth } from '../lib/AuthContext'
import { useProfiles } from '../lib/useProfiles'
import { useSkipped } from '../lib/useSkipped'
import { useTrainingStore } from '../lib/useTrainingStore'
import { buildSchedule, findDueSlot, formatShortDate, getSlotForWeekDay, toLocalDateStr } from '../lib/schedule'
import { RoundTimer } from '../components/RoundTimer'
import { VisualGuideAccordion } from '../components/VisualGuideAccordion'
import { getVisualGuideForTask } from '../data/visualGuides'
import { unlockAudio } from '../lib/sound'
import type { ChecklistGroup, DayLevel, SessionTask, TimerConfig } from '../data/types'

type Mode = 'solo' | 'team'

const LEVEL_BADGE_LIGHT: Record<DayLevel, string> = {
  Hard: 'bg-rose-500/12 text-rose-700 border-rose-500/20',
  Medium: 'bg-amber-500/12 text-amber-800 border-amber-500/20',
  Light: 'bg-sky-500/12 text-sky-800 border-sky-500/20',
  'Very light': 'bg-[#A3C639]/20 text-[#4A6108] border-[#A3C639]/35',
  Rest: 'bg-black/5 text-[#141714]/60 border-black/10',
}

function fmtConfig(cfg: TimerConfig) {
  if (cfg.segments && cfg.segments.length > 0) {
    return `${Math.round(cfg.workSec / 60)} min · ${cfg.segments.length} steps`
  }
  const unit = cfg.workSec >= 60 && cfg.workSec % 60 === 0 ? `${cfg.workSec / 60}m` : `${cfg.workSec}s`
  const parts = [`${cfg.rounds} × ${unit}${cfg.turnBased ? ' each' : ''}`]
  if (cfg.restSec > 0) parts.push(`${cfg.restSec}s rest`)
  return parts.join(' · ')
}

export function DayPage() {
  const { weekNumber, dayId } = useParams()
  return <DayPageInner key={`${weekNumber ?? ''}:${dayId ?? ''}`} weekNumber={weekNumber} dayId={dayId} />
}

function DayPageInner({ weekNumber, dayId }: { weekNumber?: string; dayId?: string }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const profiles = useProfiles()
  const { completions, loading, isDone, toggle, markDone, markAllDone, unmarkAllDone } = useCompletions()
  const { isSkipped, skip, unskip, toggleSkip, skipRemaining, unskipAll } = useSkipped()
  const store = useTrainingStore()

  const [mode, setMode] = useState<Mode>(() => {
    try {
      return localStorage.getItem('hitoff_mode') === 'team' ? 'team' : 'solo'
    } catch {
      return 'solo'
    }
  })
  const [startsFirst, setStartsFirst] = useState<'me' | 'partner'>(() => {
    try {
      return localStorage.getItem('hitoff_starts_first') === 'partner' ? 'partner' : 'me'
    } catch {
      return 'me'
    }
  })
  const [activeTimer, setActiveTimer] = useState<{ task: SessionTask; cfg: TimerConfig; mode: Mode } | null>(null)
  const [guidedIndex, setGuidedIndex] = useState<number | null>(null)

  const handleSelectMode = (m: Mode) => {
    setMode(m)
    try {
      localStorage.setItem('hitoff_mode', m)
    } catch { }
  }

  const handleSelectStartsFirst = (who: 'me' | 'partner') => {
    setStartsFirst(who)
    try {
      localStorage.setItem('hitoff_starts_first', who)
    } catch { }
  }

  const week = PROGRAM.find((w) => w.weekNumber === Number(weekNumber))
  const rawDay = week?.days.find((d) => d.id === dayId)

  const slot = week && rawDay
    ? getSlotForWeekDay(week.weekNumber, rawDay.id, store.settings.ramadanStartDate, store.settings.eidDate)
    : undefined

  const override = week && rawDay ? store.getDayOverride(week.weekNumber, rawDay.id) : null
  const day = useMemo(() => {
    if (!rawDay) return undefined
    if (override === 'very_light') return VERY_LIGHT_FALLBACK
    if (slot?.isEid) return slot.day
    return rawDay
  }, [rawDay, override, slot])

  const today = toLocalDateStr(new Date())
  const dateKey = slot?.dateStr ?? today
  // A missed session that's due now is shown under today's date.
  const due =
    user && !loading
      ? findDueSlot(
          buildSchedule(store.settings.ramadanStartDate, store.settings.eidDate),
          today,
          completions,
          user.id,
          store.dayOverrides,
        )
      : undefined
  const isDue = !!slot && due?.week.weekNumber === slot.week.weekNumber && due.day.id === slot.day.id
  const existingMax = store.pushupMaxLogs.find((l) => l.date === dateKey)?.max
  const existingPartnerMax = store.partnerPushupMaxLogs.find((l) => l.date === dateKey)?.max
  const [maxInput, setMaxInput] = useState<string>(existingMax ? String(existingMax) : '')
  const [partnerMaxInput, setPartnerMaxInput] = useState<string>(existingPartnerMax ? String(existingPartnerMax) : '')
  const existingCheck = store.weeklyCheckLogs.find((l) => l.date === dateKey)
  const [weightInput, setWeightInput] = useState<string>(existingCheck?.weightKg ? String(existingCheck.weightKg) : '')
  const [heelInput, setHeelInput] = useState<string>(existingCheck?.heelDistanceCm ? String(existingCheck.heelDistanceCm) : '')
  const [videoFilmed, setVideoFilmed] = useState<boolean>(existingCheck?.videoFilmed ?? false)

  const existingStrength = week && rawDay ? store.strengthLogs[`${week.weekNumber}:${rawDay.id}`] : undefined
  const [strengthInputs, setStrengthInputs] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {}
    existingStrength?.forEach((s) => {
      map[s.exercise] = s.sets
    })
    return map
  })

  if (!week || !day || !rawDay) return <div className="p-6 text-white/60">Session not found.</div>

  const partners = profiles.filter((p) => p.id !== user?.id)
  const partnerIds = partners.map((p) => p.id)
  const myName = user?.user_metadata?.display_name ?? 'You'
  const partnerName = partners[0]?.display_name ?? 'Partner'
  const firstName = startsFirst === 'me' ? myName : partnerName
  const secondName = startsFirst === 'me' ? partnerName : myName

  const doneCount = day.tasks.filter((t) => isDone(week.weekNumber, day.id, t.id, user?.id)).length
  const pctDone = day.tasks.length ? Math.round((doneCount / day.tasks.length) * 100) : 0
  const skippedCount = day.tasks.filter(
    (t) => !isDone(week.weekNumber, day.id, t.id, user?.id) && isSkipped(week.weekNumber, day.id, t.id),
  ).length
  const remainingTasks = day.tasks.filter((t) => !isDone(week.weekNumber, day.id, t.id, user?.id))

  const timedTasks = day.tasks.filter((t) => t[mode] ?? t.solo ?? t.team)

  const getTaskCfg = (t: SessionTask): { cfg: TimerConfig; effectiveMode: Mode } | null => {
    const cfg = t[mode] ?? t.solo ?? t.team
    if (!cfg) return null
    const effectiveMode: Mode = !t[mode] ? (t.solo ? 'solo' : 'team') : mode
    return { cfg, effectiveMode }
  }

  const handleStartGuided = () => {
    if (timedTasks.length === 0) return
    unlockAudio()
    setGuidedIndex(0)
  }

  const handleStartTimer = (task: SessionTask, cfg: TimerConfig, taskMode: Mode) => {
    unlockAudio()
    setActiveTimer({ task, cfg, mode: taskMode })
  }

  const handleMarkAllDone = () => {
    if (remainingTasks.length === 0) return
    const ids = remainingTasks.map((t) => t.id)
    unskipAll(week.weekNumber, day.id)
    markAllDone(week.weekNumber, day.id, ids, mode, partnerIds)
  }

  const handleSkipRemaining = () => {
    const uncompletedIds = remainingTasks.filter((t) => !isSkipped(week.weekNumber, day.id, t.id)).map((t) => t.id)
    skipRemaining(week.weekNumber, day.id, uncompletedIds)
  }

  const groupStatus = (group: ChecklistGroup) => {
    const groupTasks = day.tasks.filter((t) => t.checklistGroup === group)
    if (groupTasks.length === 0) return null
    const allDone = groupTasks.every((t) => isDone(week.weekNumber, day.id, t.id, user?.id))
    return { groupTasks, allDone }
  }

  const toggleGroup = (group: ChecklistGroup) => {
    const status = groupStatus(group)
    if (!status) return
    const ids = status.groupTasks.map((t) => t.id)
    if (status.allDone) {
      unmarkAllDone(week.weekNumber, day.id, ids, mode, partnerIds)
    } else {
      markAllDone(week.weekNumber, day.id, ids, mode, partnerIds)
    }
  }

  const guidedTask = guidedIndex !== null ? timedTasks[guidedIndex] : null
  const guidedCfg = guidedTask ? getTaskCfg(guidedTask) : null

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#0B0C0B]">
      {/* LIGHT TOP EDITORIAL CANVAS */}
      <div className="bg-[#F2F3F1] text-[#141714]">
        <header className="bg-white rounded-b-[26px] px-5 py-3.5 shadow-[0_4px_20px_rgba(20,23,20,0.04)] flex items-center justify-between">
          <button
            onClick={() => navigate(`/week/${week.weekNumber}`)}
            className="text-sm font-medium text-[#141714]/60 hover:text-[#141714] transition-colors"
          >
            ← {week.label}
          </button>
          <span className="text-[14px] font-medium text-[#141714]">
            {slot ? formatShortDate(isDue ? today : slot.dateStr) : `Day ${day.dayNumber}`}
          </span>
          {doneCount < day.tasks.length ? (
            <button
              onClick={handleMarkAllDone}
              className="text-xs font-medium text-[#5F7B12] hover:text-[#42570A] transition-colors"
            >
              Complete all
            </button>
          ) : (
            <button
              onClick={() => unmarkAllDone(week.weekNumber, day.id, day.tasks.map((t) => t.id), mode, partnerIds)}
              className="text-xs font-medium text-[#141714]/50 hover:text-[#141714] transition-colors"
            >
              Reset
            </button>
          )}
        </header>

        {/* Elevated White Session Hero Card */}
        <div className="px-4 pt-4 pb-5">
          <div className="bg-white rounded-[28px] p-5 shadow-[0_14px_36px_rgba(20,23,20,0.06)] border border-black/[0.04]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${LEVEL_BADGE_LIGHT[day.level]}`}>
                    {day.level}
                  </span>
                  {day.totalMinutes > 0 && (
                    <span className="text-xs text-[#8E928C]">{day.totalMinutes} min</span>
                  )}
                  {override === 'bad_day' && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800">
                      Bad day
                    </span>
                  )}
                  {override === 'very_light' && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#A3C639]/25 text-[#4A6108]">
                      Very light
                    </span>
                  )}
                </div>

                <h1 className="text-[19px] font-medium tracking-tight text-[#141714] leading-snug">
                  {day.title}
                </h1>

                <div className="flex items-baseline gap-2 mt-2.5">
                  <span className="text-[36px] leading-none font-extralight tracking-tight text-[#141714] tabular-nums">
                    {pctDone}
                    <span className="text-base text-[#8E928C] ml-0.5">%</span>
                  </span>
                  <span className="text-xs text-[#8E928C] tabular-nums">
                    {doneCount}/{day.tasks.length} blocks
                    {skippedCount > 0 ? ` · ${skippedCount} skipped` : ''}
                  </span>
                </div>
              </div>

              {/* Luminous Orb Start Guided CTA */}
              {timedTasks.length > 0 && (
                <button
                  onClick={handleStartGuided}
                  className="relative w-20 h-20 flex flex-col items-center justify-center shrink-0 group"
                  title="Start Guided Session"
                >
                  <div
                    className="w-14 h-14 rounded-full bg-[#141714] shadow-[0_0_24px_rgba(163,198,57,0.45)] flex items-center justify-center group-hover:scale-105 active:scale-95 transition-transform"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#B4D654] flex items-center justify-center text-[#141714]">
                      <svg className="w-3 h-3 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                  </div>
                  <span className="text-[10px] font-medium text-[#141714]/65 mt-1">Guided</span>
                </button>
              )}
            </div>

            {/* Clean Solo / Team Pill */}
            <div className="mt-4 pt-3.5 border-t border-black/[0.06] flex items-center justify-between gap-3">
              <div className="pill-toggle-light rounded-full flex p-1 flex-1">
                {(['solo', 'team'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => handleSelectMode(m)}
                    className={`flex-1 rounded-full py-1.5 text-xs font-medium transition-all ${mode === m ? 'bg-[#141714] text-white shadow-sm' : 'text-[#141714]/55'
                      }`}
                  >
                    {m === 'solo' ? 'Solo' : 'Team'}
                  </button>
                ))}
              </div>
              {remainingTasks.some((t) => !isSkipped(week.weekNumber, day.id, t.id)) && doneCount < day.tasks.length && (
                <button
                  onClick={handleSkipRemaining}
                  className="text-xs text-[#8E928C] hover:text-[#141714] px-2 py-1 transition-colors"
                >
                  Skip rest
                </button>
              )}
            </div>
            {/* Who Goes First Selector (Team Mode) */}
            {mode === 'team' && (
              <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="text-[#8E928C]">Who strikes first?</span>
                <div className="pill-toggle-light rounded-full flex p-0.5">
                  <button
                    onClick={() => handleSelectStartsFirst('me')}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition-all ${startsFirst === 'me' ? 'bg-[#141714] text-white' : 'text-[#141714]/55'
                      }`}
                  >
                    {myName} first
                  </button>
                  <button
                    onClick={() => handleSelectStartsFirst('partner')}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition-all ${startsFirst === 'partner' ? 'bg-[#141714] text-white' : 'text-[#141714]/55'
                      }`}
                  >
                    {partnerName} first
                  </button>
                </div>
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

      {/* DARK SHEET CONTENT */}
      <div className="flex-1 overflow-y-auto px-5 pt-3 pb-8 space-y-3.5">
        {/* 3-Item Session Checklist Strip */}
        {day.type !== 'rest' && (
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { key: 'main' as const, label: 'Main' },
                { key: 'pushups' as const, label: 'Push-ups' },
                { key: 'widesit' as const, label: 'Wide sit' },
              ] as const
            ).map(({ key, label }) => {
              const st = groupStatus(key)
              if (!st) return null
              return (
                <button
                  key={key}
                  onClick={() => toggleGroup(key)}
                  className={`py-2.5 px-3 rounded-2xl text-xs font-medium border transition-all flex items-center justify-center gap-2 ${st.allDone
                    ? 'bg-[#14180F] border-[#B4D654]/40 text-[#D4EC8A]'
                    : 'bg-white/[0.04] border-white/[0.08] text-white/65 hover:text-white'
                    }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${st.allDone ? 'bg-[#B4D654]' : 'bg-white/25'
                      }`}
                  />
                  <span className="truncate">{label}</span>
                </button>
              )
            })}
          </div>
        )}

        {/* Daily Push-up Target */}
        {(store.dailyPushupTarget !== null || (mode === 'team' && store.partnerDailyPushupTarget !== null)) &&
          !day.isPushupTest &&
          day.type !== 'rest' && (
            <div className="rounded-2xl bg-white/[0.04] border border-white/[0.08] px-4 py-2.5 text-xs text-white/65 space-y-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span>
                  50% target{mode === 'team' ? ` (${myName})` : ''}:{' '}
                  <strong className="text-[#D4EC8A] font-medium">
                    {store.dailyPushupTarget !== null ? `${store.dailyPushupTarget} reps/set` : '—'}
                  </strong>
                  {mode === 'team' && store.partnerDailyPushupTarget !== null && (
                    <>
                      {' · '}
                      <span>{partnerName}: </span>
                      <strong className="text-[#D4EC8A] font-medium">
                        {store.partnerDailyPushupTarget} reps/set
                      </strong>
                    </>
                  )}
                </span>
                {((store.latestPushupMax ?? 99) < 6 || (mode === 'team' && (store.latestPartnerPushupMax ?? 99) < 6)) && (
                  <span className="text-amber-300 font-medium">Hands on table (&lt;6)</span>
                )}
              </div>
            </div>
          )}

        {/* Bad Day & Very Light Switches */}
        {rawDay.type !== 'rest' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                store.setDayOverride(week.weekNumber, rawDay.id, override === 'bad_day' ? null : 'bad_day')
              }
              className={`flex-1 rounded-2xl px-3.5 py-2.5 text-xs font-medium border transition-all ${override === 'bad_day'
                ? 'bg-amber-500/15 border-amber-400/45 text-amber-200'
                : 'bg-white/[0.03] border-white/[0.08] text-white/60 hover:text-white'
                }`}
              title="1 set of push-ups + 2 min wide sit — keeps your streak"
            >
              {override === 'bad_day' ? 'Bad day active · keeps streak' : 'Bad day (1 set + 2m wide sit)'}
            </button>

            {rawDay.type !== 'very_light' && (
              <button
                onClick={() =>
                  store.setDayOverride(week.weekNumber, rawDay.id, override === 'very_light' ? null : 'very_light')
                }
                className={`rounded-2xl px-3.5 py-2.5 text-xs font-medium border transition-all ${override === 'very_light'
                  ? 'bg-[#14180F] border-[#B4D654]/45 text-[#D4EC8A]'
                  : 'bg-white/[0.03] border-white/[0.08] text-white/60 hover:text-white'
                  }`}
              >
                {override === 'very_light' ? 'Restore day' : 'Very light'}
              </button>
            )}
          </div>
        )}

        {/* Combo Numbers Legend */}
        {day.type === 'muay_thai' && (
          <div className="rounded-[20px] bg-white/[0.03] border border-white/[0.07] px-4 py-3">
            <div className="text-[10px] uppercase tracking-widest text-white/40 font-medium mb-2">
              Combo numbers
            </div>
            <div className="flex flex-wrap gap-1.5">
              {COMBO_LEGEND.map((c) => (
                <span key={c.num} className="text-[11px] bg-white/[0.04] border border-white/[0.07] rounded-full px-2.5 py-0.5 text-white/75">
                  <span className="text-[#B4D654] font-semibold mr-1">{c.num}</span>
                  {c.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Session Blocks */}
        <div className="flex flex-col gap-3">
          {day.tasks.map((task) => {
            const mine = isDone(week.weekNumber, day.id, task.id, user?.id)
            const skipped = !mine && isSkipped(week.weekNumber, day.id, task.id)
            const others = profiles.filter((p) => p.id !== user?.id && isDone(week.weekNumber, day.id, task.id, p.id))
            const resolved = getTaskCfg(task)
            const cfg = resolved?.cfg
            const effectiveMode = resolved?.effectiveMode ?? mode
            const guide = getVisualGuideForTask(task.label, task.description)

            const handleToggleCompletion = () => {
              if (skipped) unskip(week.weekNumber, day.id, task.id)
              toggle(week.weekNumber, day.id, task.id, effectiveMode, partnerIds)
            }

            return (
              <div
                key={task.id}
                className={`relative overflow-hidden rounded-[24px] p-4 transition-all ${mine
                  ? 'bg-[#14180F] border border-[#2C361B]'
                  : skipped
                    ? 'bg-white/[0.02] border border-white/[0.05] opacity-55'
                    : 'bg-white/[0.04] border border-white/[0.08]'
                  }`}
              >
                {mine && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(80% 100% at 85% 100%, rgba(180,214,84,0.16) 0%, rgba(20,24,15,0) 70%)',
                    }}
                  />
                )}

                <div className="relative z-10 flex items-start gap-3.5">
                  <button
                    onClick={handleToggleCompletion}
                    aria-label={mine ? 'Mark incomplete' : 'Mark complete'}
                    className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5 text-xs transition-colors ${mine
                      ? 'bg-[#B4D654] border-[#B4D654] text-[#141714] font-bold'
                      : 'border-white/25 hover:border-white/50'
                      }`}
                  >
                    {mine && '✓'}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className={`text-[15px] font-normal leading-snug ${mine ? 'text-white/60 line-through' : 'text-white'}`}>
                          {task.label}
                        </div>
                        {cfg && (
                          <div className="text-[11px] text-white/45 mt-0.5 tabular-nums">{fmtConfig(cfg)}</div>
                        )}
                      </div>

                      {cfg && (
                        <button
                          onClick={() => handleStartTimer(task, cfg, effectiveMode)}
                          className="w-8 h-8 rounded-full border border-white/15 bg-white/[0.07] hover:bg-[#B4D654] hover:text-[#141714] hover:border-[#B4D654] flex items-center justify-center text-white/80 transition-all shrink-0"
                          aria-label={`Start timer for ${task.label}`}
                        >
                          <svg className="w-3 h-3 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </button>
                      )}
                    </div>

                    <p className="text-white/55 text-xs leading-relaxed mt-2">{task.description}</p>

                    {cfg?.roundLabels && cfg.roundLabels.length > 0 && (
                      <div className="mt-2.5 flex flex-col gap-1 bg-white/[0.03] border border-white/[0.06] rounded-xl px-3 py-2">
                        {cfg.roundLabels.map((rl) => (
                          <div key={rl} className="text-[11px] text-white/75 flex items-center gap-2">
                            <span className="w-1 h-1 rounded-full bg-[#B4D654] shrink-0" />
                            <span>{rl}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {mode === 'team' && cfg && (
                      <div className="mt-2">
                        {cfg.roles ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#D4EC8A] bg-[#14180F] border border-[#2C361B] rounded-full px-2.5 py-0.5">
                            Start: {firstName} ({cfg.roles[0]}) · {secondName} ({cfg.roles[1]})
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-[11px] text-white/45 bg-white/[0.04] border border-white/[0.07] rounded-full px-2.5 py-0.5">
                            Side by side · both together
                          </span>
                        )}
                      </div>
                    )}

                    {!mine && cfg && (
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          onClick={() => toggleSkip(week.weekNumber, day.id, task.id)}
                          className="text-[11px] text-white/35 hover:text-white/75 transition-colors"
                        >
                          {skipped ? 'Unskip block' : 'Skip block'}
                        </button>
                      </div>
                    )}

                    {others.length > 0 && (
                      <div className="text-[11px] text-[#D4EC8A]/85 mt-2">
                        Completed with {others.map((o) => o.display_name).join(', ')}
                      </div>
                    )}

                    <VisualGuideAccordion guide={guide} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Push-up Max Test Logger */}
        {day.isPushupTest && (
          <div className="rounded-[24px] bg-[#14180F] border border-[#2C361B] p-4 space-y-3">
            <div className="text-xs uppercase tracking-widest text-[#D4EC8A] font-medium">Push-up Max Test</div>
            <p className="text-xs text-white/55">
              Log clean max reps. Daily sets automatically use 50% of the latest max.
            </p>
            <div className={mode === 'team' ? 'grid grid-cols-2 gap-2.5' : 'flex items-center gap-2'}>
              <div className={mode === 'team' ? '' : 'flex-1'}>
                {mode === 'team' && (
                  <label className="text-[11px] text-white/45 block mb-1">{myName} max</label>
                )}
                <input
                  type="number"
                  min={1}
                  placeholder={mode === 'team' ? 'Clean max' : 'Clean max reps'}
                  value={maxInput}
                  onChange={(e) => setMaxInput(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#B4D654]"
                />
              </div>

              {mode === 'team' && (
                <div>
                  <label className="text-[11px] text-white/45 block mb-1">{partnerName} max</label>
                  <input
                    type="number"
                    min={1}
                    placeholder="Clean max"
                    value={partnerMaxInput}
                    onChange={(e) => setPartnerMaxInput(e.target.value)}
                    className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#B4D654]"
                  />
                </div>
              )}

              {mode === 'solo' && (
                <button
                  onClick={() => {
                    const val = Number(maxInput)
                    if (val > 0) store.logPushupMax(dateKey, val)
                  }}
                  className="px-4 py-2 rounded-xl bg-[#B4D654] text-[#141714] text-xs font-semibold"
                >
                  Save
                </button>
              )}
            </div>

            {mode === 'team' && (
              <button
                onClick={() => {
                  const val = Number(maxInput)
                  if (val > 0) store.logPushupMax(dateKey, val)
                  const pVal = Number(partnerMaxInput)
                  if (pVal > 0) store.logPartnerPushupMax(dateKey, pVal)
                }}
                className="w-full py-2 rounded-xl bg-[#B4D654] text-[#141714] text-xs font-semibold"
              >
                Save both max tests
              </button>
            )}

            {(existingMax || (mode === 'team' && existingPartnerMax)) && (
              <div className="text-xs text-[#D4EC8A] space-y-0.5">
                {existingMax && (
                  <div>
                    {mode === 'team' ? `${myName}: ` : 'Logged: '}
                    {existingMax} reps · target: {Math.max(1, Math.round(existingMax * 0.5))}
                  </div>
                )}
                {mode === 'team' && existingPartnerMax && (
                  <div>
                    {partnerName}: {existingPartnerMax} reps · target: {Math.max(1, Math.round(existingPartnerMax * 0.5))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Strength Sets & Reps Logger */}
        {day.strengthExercises && day.strengthExercises.length > 0 && (
          <div className="rounded-[24px] bg-[#14180F] border border-[#2C361B] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-widest text-[#D4EC8A] font-medium">Strength Log</div>
              <button
                onClick={() => {
                  const logs = day.strengthExercises!.map((ex) => ({
                    exercise: ex.name,
                    sets: strengthInputs[ex.name] ?? '',
                  }))
                  store.saveStrengthLog(week.weekNumber, rawDay.id, logs)
                }}
                className="text-xs font-semibold bg-[#B4D654] text-[#141714] px-3.5 py-1 rounded-full"
              >
                Save sets
              </button>
            </div>
            <div className="space-y-2.5">
              {day.strengthExercises.map((ex) => (
                <div key={ex.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/85">{ex.name}</span>
                    <span className="text-white/40 tabular-nums">{ex.sets} × {ex.target}</span>
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. 12, 12, 10"
                    value={strengthInputs[ex.name] ?? ''}
                    onChange={(e) => setStrengthInputs((prev) => ({ ...prev, [ex.name]: e.target.value }))}
                    className="w-full bg-white/[0.05] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-[#B4D654]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Weekly Check Logger */}
        {day.isWeeklyCheck && (
          <div className="rounded-[24px] bg-[#14180F] border border-[#2C361B] p-4 space-y-3">
            <div className="text-xs uppercase tracking-widest text-[#D4EC8A] font-medium">
              {week.weekNumber === 12 ? 'Final Program Check' : 'Weekly Check (Measure Warm)'}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] text-white/45 block mb-1">Body weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 64.5"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#B4D654]"
                />
              </div>
              <div>
                <label className="text-[11px] text-white/45 block mb-1">Heel distance (cm)</label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="e.g. 110"
                  value={heelInput}
                  onChange={(e) => setHeelInput(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-[#B4D654]"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-white/75 cursor-pointer">
              <input
                type="checkbox"
                checked={videoFilmed}
                onChange={(e) => setVideoFilmed(e.target.checked)}
                className="accent-[#B4D654] w-4 h-4"
              />
              <span>Weekly round video filmed</span>
            </label>
            <button
              onClick={() =>
                store.logWeeklyCheck({
                  date: dateKey,
                  weightKg: weightInput ? Number(weightInput) : undefined,
                  heelDistanceCm: heelInput ? Number(heelInput) : undefined,
                  videoFilmed,
                })
              }
              className="w-full py-2.5 rounded-xl bg-[#B4D654] text-[#141714] text-xs font-semibold"
            >
              Save weekly check
            </button>
          </div>
        )}

        {/* Safety Note */}
        <div className="rounded-2xl bg-rose-500/10 border border-rose-500/20 px-4 py-3 text-[11px] text-rose-200/80 leading-relaxed">
          <strong className="text-rose-300 font-medium">Safety:</strong> {SAFETY_NOTE}
        </div>
      </div>

      {activeTimer && (
        <RoundTimer
          workSec={activeTimer.cfg.workSec}
          restSec={activeTimer.cfg.restSec}
          rounds={activeTimer.cfg.rounds}
          modeLabel={activeTimer.cfg.label}
          turnBased={activeTimer.cfg.turnBased}
          roles={activeTimer.cfg.roles}
          swapEverySec={activeTimer.mode === 'team' ? activeTimer.cfg.swapEverySec : undefined}
          myName={myName}
          partnerName={partnerName}
          startsFirst={startsFirst}
          segments={activeTimer.cfg.segments}
          roundLabels={activeTimer.cfg.roundLabels}
          guide={getVisualGuideForTask(activeTimer.task.label, activeTimer.task.description)}
          onClose={() => setActiveTimer(null)}
          onComplete={() => {
            unskip(week.weekNumber, day.id, activeTimer.task.id)
            markDone(week.weekNumber, day.id, activeTimer.task.id, activeTimer.mode, partnerIds)
          }}
          onSkip={() => {
            skip(week.weekNumber, day.id, activeTimer.task.id)
            setActiveTimer(null)
          }}
        />
      )}

      {guidedIndex !== null && guidedTask && guidedCfg && (
        <RoundTimer
          key={guidedTask.id}
          workSec={guidedCfg.cfg.workSec}
          restSec={guidedCfg.cfg.restSec}
          rounds={guidedCfg.cfg.rounds}
          modeLabel={guidedCfg.cfg.label}
          turnBased={guidedCfg.cfg.turnBased}
          roles={guidedCfg.cfg.roles}
          swapEverySec={guidedCfg.effectiveMode === 'team' ? guidedCfg.cfg.swapEverySec : undefined}
          myName={myName}
          partnerName={partnerName}
          startsFirst={startsFirst}
          segments={guidedCfg.cfg.segments}
          roundLabels={guidedCfg.cfg.roundLabels}
          autoStart={guidedIndex > 0}
          guidedInfo={{
            index: guidedIndex,
            total: timedTasks.length,
            title: guidedTask.label,
            nextTitle: timedTasks[guidedIndex + 1]?.label,
          }}
          guide={getVisualGuideForTask(guidedTask.label, guidedTask.description)}
          onClose={() => setGuidedIndex(null)}
          onComplete={() => {
            unskip(week.weekNumber, day.id, guidedTask.id)
            markDone(week.weekNumber, day.id, guidedTask.id, guidedCfg.effectiveMode, partnerIds)
            if (guidedIndex + 1 < timedTasks.length) {
              setTimeout(() => setGuidedIndex((i) => (i !== null ? i + 1 : null)), 700)
            } else {
              setTimeout(() => setGuidedIndex(null), 900)
            }
          }}
          onSkip={() => {
            skip(week.weekNumber, day.id, guidedTask.id)
            if (guidedIndex + 1 < timedTasks.length) {
              setGuidedIndex((i) => (i !== null ? i + 1 : null))
            } else {
              setGuidedIndex(null)
            }
          }}
        />
      )}
    </div>
  )
}

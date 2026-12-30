import { EID_REST_DAY, PROGRAM } from '../data/program'
import type { DaySession, Week } from '../data/types'

export const PLAN_START_DATE = '2026-12-21'
export const DEFAULT_RAMADAN_START = '2027-02-08'
export const DEFAULT_EID_DATE = '2027-03-10'
export const TOTAL_PLAN_DAYS = 119

export interface CalendarSlot {
  dayIndex: number // 0..118
  dateStr: string // YYYY-MM-DD
  week: Week
  day: DaySession
  isEid: boolean
}

export function toLocalDateStr(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() + days)
  return toLocalDateStr(dt)
}

export function diffDays(fromStr: string, toStr: string): number {
  const [y1, m1, d1] = fromStr.split('-').map(Number)
  const [y2, m2, d2] = toStr.split('-').map(Number)
  const a = new Date(y1, m1 - 1, d1).getTime()
  const b = new Date(y2, m2 - 1, d2).getTime()
  return Math.round((b - a) / 86400000)
}

export function formatShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

/**
 * Builds the 119-day schedule (Mon 21 Dec 2026 – Sun 18 Apr 2027).
 * Weeks 1-7 (days 0..48), Ramadan 5 weeks (starting at ramadanStartDate, 35 days), Weeks 8-12 (35 days).
 * If ramadanStartDate shifts slightly for moon sighting, Ramadan days still occupy their 35-day window
 * and Eid day becomes a Rest day.
 */
export function buildSchedule(
  ramadanStartDate = DEFAULT_RAMADAN_START,
  eidDate = DEFAULT_EID_DATE,
): CalendarSlot[] {
  const ramadanStartOffset = Math.max(42, Math.min(63, diffDays(PLAN_START_DATE, ramadanStartDate)))
  const ramadanEndOffset = ramadanStartOffset + 35

  const weeks1to7 = PROGRAM.filter((w) => w.weekNumber >= 1 && w.weekNumber <= 7)
  const ramadanWeeks = PROGRAM.filter((w) => w.isRamadan)
  const weeks8to12 = PROGRAM.filter((w) => w.weekNumber >= 8 && w.weekNumber <= 12)

  const slots: CalendarSlot[] = []

  // Helper to flatten weeks into day entries
  const flatten = (weeks: Week[]) => weeks.flatMap((w) => w.days.map((d) => ({ week: w, day: d })))

  const preRamadan = flatten(weeks1to7) // 49 days
  const ramadanFlat = flatten(ramadanWeeks) // 35 days
  const postRamadan = flatten(weeks8to12) // 35 days

  for (let i = 0; i < TOTAL_PLAN_DAYS; i++) {
    const dateStr = addDays(PLAN_START_DATE, i)
    let entry: { week: Week; day: DaySession }

    if (i < ramadanStartOffset) {
      entry = preRamadan[i % preRamadan.length]
    } else if (i < ramadanEndOffset) {
      entry = ramadanFlat[(i - ramadanStartOffset) % ramadanFlat.length]
    } else {
      const postIdx = i - ramadanEndOffset
      entry = postRamadan[Math.min(postIdx, postRamadan.length - 1)]
    }

    const isEid = dateStr === eidDate
    slots.push({
      dayIndex: i,
      dateStr,
      week: entry.week,
      day: isEid ? EID_REST_DAY : entry.day,
      isEid,
    })
  }

  return slots
}

export function getSlotForDate(
  dateStr: string,
  ramadanStartDate = DEFAULT_RAMADAN_START,
  eidDate = DEFAULT_EID_DATE,
): { slot: CalendarSlot; status: 'active' | 'before' | 'after' } {
  const slots = buildSchedule(ramadanStartDate, eidDate)
  const idx = diffDays(PLAN_START_DATE, dateStr)
  if (idx < 0) return { slot: slots[0], status: 'before' }
  if (idx >= slots.length) return { slot: slots[slots.length - 1], status: 'after' }
  return { slot: slots[idx], status: 'active' }
}

export function getSlotForWeekDay(
  weekNumber: number,
  dayId: string,
  ramadanStartDate = DEFAULT_RAMADAN_START,
  eidDate = DEFAULT_EID_DATE,
): CalendarSlot | undefined {
  const slots = buildSchedule(ramadanStartDate, eidDate)
  return slots.find((s) => s.week.weekNumber === weekNumber && s.day.id === dayId)
}


export const isRestSlot = (s: CalendarSlot) => s.day.type === 'rest' || s.day.tasks.length === 0

/**
 * The session to do today. A missed one waits until it's finished, and once you finish one it
 * stays for the rest of that day. Rest days stay rest, and nothing is carried into or out of
 * Ramadan, which has its own gentler plan.
 */
export function getDueSlot(
  slots: CalendarSlot[],
  today: string,
  finished: (s: CalendarSlot) => boolean,
  finishedToday: (s: CalendarSlot) => boolean,
): CalendarSlot {
  const at = diffDays(PLAN_START_DATE, today)
  const slot = slots[Math.max(0, Math.min(slots.length - 1, at))]
  if (at < 0 || at >= slots.length || isRestSlot(slot)) return slot

  const first = slots.findIndex((s) => s.week.isRamadan)
  const last = slots.reduce((found, s, i) => (s.week.isRamadan ? i : found), -1)
  const from = at < first ? 0 : at <= last ? first : last + 1
  const due = slots.slice(from, at + 1).filter((s) => !isRestSlot(s))
  return due.find((s) => finished(s) && finishedToday(s)) ?? due.find((s) => !finished(s)) ?? slot
}

import { PROGRAM } from '../data/program'
import type { DayType } from '../data/types'
import { diffDays, toLocalDateStr } from './schedule'
import type { Completion } from './useCompletions'
import type { DayOverrideMode } from './useTrainingStore'

export type BodyRegionId =
  | 'shoulders'
  | 'chest_arms'
  | 'upper_back'
  | 'core'
  | 'hips_adductors'
  | 'quads_glutes'
  | 'calves_shins'

export interface BodyRegionState {
  id: BodyRegionId
  label: string
  /** 0 = fully recovered, 1 = peak fatigue from today's workout */
  fatigue: number
  /** 100 = fully recovered, 0 = peak fatigue */
  recoveryPct: number
  /** True if today's planned workout targets this region (even before completion) */
  plannedToday: boolean
  lastHitLabel: string | null
  daysAgo: number | null
}

const REGION_LABELS: Record<BodyRegionId, string> = {
  shoulders: 'Shoulders & Delts',
  chest_arms: 'Chest & Triceps',
  upper_back: 'Upper Back & Lats',
  core: 'Core & Obliques',
  hips_adductors: 'Hips & Adductors',
  quads_glutes: 'Quads & Glutes',
  calves_shins: 'Shins & Calves',
}

export function regionsForSession(dayType: DayType, title: string, isBadDay = false): Record<BodyRegionId, number> {
  if (isBadDay) {
    return {
      shoulders: 0.2,
      chest_arms: 0.55,
      upper_back: 0,
      core: 0.15,
      hips_adductors: 0.45,
      quads_glutes: 0,
      calves_shins: 0,
    }
  }
  const t = title.toLowerCase()
  if (dayType === 'muay_thai') {
    if (t.includes('kick') || t.includes('knee') || t.includes('teep')) {
      return {
        shoulders: 0.45,
        chest_arms: 0.7,
        upper_back: 0.25,
        core: 0.8,
        hips_adductors: 0.95,
        quads_glutes: 0.85,
        calves_shins: 0.9,
      }
    }
    // Hands / Defence / Flow
    return {
      shoulders: 0.95,
      chest_arms: 0.85,
      upper_back: 0.45,
      core: 0.75,
      hips_adductors: 0.7,
      quads_glutes: 0.5,
      calves_shins: 0.65,
    }
  }
  if (dayType === 'strength_a') {
    return {
      shoulders: 0.5,
      chest_arms: 0.95,
      upper_back: 0.9,
      core: 0.85,
      hips_adductors: 0.7,
      quads_glutes: 0.9,
      calves_shins: 0.35,
    }
  }
  if (dayType === 'strength_b') {
    return {
      shoulders: 0.9,
      chest_arms: 0.65,
      upper_back: 0.55,
      core: 0.65,
      hips_adductors: 0.75,
      quads_glutes: 0.95,
      calves_shins: 0.5,
    }
  }
  if (dayType === 'light') {
    return {
      shoulders: 0.15,
      chest_arms: 0.35,
      upper_back: 0.1,
      core: 0.2,
      hips_adductors: 0.55,
      quads_glutes: 0.25,
      calves_shins: 0.35,
    }
  }
  if (dayType === 'very_light') {
    return {
      shoulders: 0.05,
      chest_arms: 0.2,
      upper_back: 0,
      core: 0.1,
      hips_adductors: 0.3,
      quads_glutes: 0.1,
      calves_shins: 0.1,
    }
  }
  return {
    shoulders: 0,
    chest_arms: 0,
    upper_back: 0,
    core: 0,
    hips_adductors: 0,
    quads_glutes: 0,
    calves_shins: 0,
  }
}

/** Recovery decay multiplier by days elapsed since workout (fades smoothly over 3 days). */
function decayFactor(daysAgo: number): number {
  if (daysAgo <= 0) return 1.0
  if (daysAgo === 1) return 0.62
  if (daysAgo === 2) return 0.28
  if (daysAgo === 3) return 0.1
  return 0
}

export function computeBodyRecovery(
  completions: Completion[],
  userId: string,
  todayType: DayType,
  todayTitle: string,
  dayOverrides: Record<string, DayOverrideMode> = {},
): BodyRegionState[] {
  const todayStr = toLocalDateStr(new Date())
  const mine = completions.filter((c) => c.user_id === userId)

  // Group completions by (date + week + day) so a day's completed fraction scales its impact
  const sessionMap = new Map<
    string,
    { dateStr: string; weekNumber: number; dayId: string; count: number }
  >()
  for (const c of mine) {
    const dateStr = c.completed_at.slice(0, 10)
    const key = `${dateStr}:${c.week_number}:${c.day_id}`
    const prev = sessionMap.get(key)
    if (prev) prev.count += 1
    else sessionMap.set(key, { dateStr, weekNumber: c.week_number, dayId: c.day_id, count: 1 })
  }

  const maxFatigue: Record<BodyRegionId, { val: number; label: string | null; daysAgo: number | null }> = {
    shoulders: { val: 0, label: null, daysAgo: null },
    chest_arms: { val: 0, label: null, daysAgo: null },
    upper_back: { val: 0, label: null, daysAgo: null },
    core: { val: 0, label: null, daysAgo: null },
    hips_adductors: { val: 0, label: null, daysAgo: null },
    quads_glutes: { val: 0, label: null, daysAgo: null },
    calves_shins: { val: 0, label: null, daysAgo: null },
  }

  for (const s of sessionMap.values()) {
    const daysAgo = diffDays(s.dateStr, todayStr)
    if (daysAgo < 0 || daysAgo > 3) continue
    const decay = decayFactor(daysAgo)
    if (decay <= 0) continue

    const week = PROGRAM.find((w) => w.weekNumber === s.weekNumber)
    const day = week?.days.find((d) => d.id === s.dayId)
    if (!day) continue

    const isBad = dayOverrides[`${s.weekNumber}:${s.dayId}`] === 'bad_day'
    const completionRatio = isBad ? 0.5 : Math.min(1, s.count / Math.max(1, day.tasks.length))
    const weights = regionsForSession(day.type, day.title, isBad)

    const whenLabel =
      daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : `${daysAgo}d ago`

    ;(Object.keys(weights) as BodyRegionId[]).forEach((rid) => {
      const impact = weights[rid] * completionRatio * decay
      if (impact > maxFatigue[rid].val) {
        maxFatigue[rid] = {
          val: impact,
          label: `${whenLabel} · ${day.title}`,
          daysAgo,
        }
      }
    })
  }

  const todayTargets = regionsForSession(todayType, todayTitle)

  return (Object.keys(REGION_LABELS) as BodyRegionId[]).map((id) => {
    const f = Math.min(1, maxFatigue[id].val)
    return {
      id,
      label: REGION_LABELS[id],
      fatigue: f,
      recoveryPct: Math.round((1 - f) * 100),
      plannedToday: todayTargets[id] >= 0.45,
      lastHitLabel: maxFatigue[id].label,
      daysAgo: maxFatigue[id].daysAgo,
    }
  })
}

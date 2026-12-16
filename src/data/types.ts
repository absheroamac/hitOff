export type DayType =
  | 'muay_thai'
  | 'strength_a'
  | 'strength_b'
  | 'light'
  | 'very_light'
  | 'rest'

export type DayLevel = 'Hard' | 'Medium' | 'Light' | 'Very light' | 'Rest'

export type ChecklistGroup = 'main' | 'pushups' | 'widesit'

export interface TimerConfig {
  workSec: number
  restSec: number
  /** Total rounds (or rounds per partner when turnBased is true). */
  rounds: number
  label: string
  /** True when partners take turns in distinct roles (e.g. caller/striker). */
  turnBased?: boolean
  /** [active-partner role, other-partner role]. */
  roles?: [string, string]
  /** Optional mid-round swap cue interval in seconds (e.g. 60s for 2-min Muay Thai rounds). */
  swapEverySec?: number
  /**
   * Named sub-phases that play in sequence within a single round (e.g. warm-up, wide sit).
   * The timer auto-advances between them and announces each one.
   */
  segments?: { label: string; sec: number }[]
  /** Cyclic exercise names for each round. */
  roundLabels?: string[]
}

export interface SessionTask {
  id: string
  label: string
  description: string
  checklistGroup: ChecklistGroup
  /** Practicing alone — shadow reps, bag work, solo strength. */
  solo?: TimerConfig
  /** Practicing with a partner — caller/striker swaps, no contact without proper pads. */
  team?: TimerConfig
}

export interface DaySession {
  id: string
  dayNumber: number
  dayName: string
  type: DayType
  level: DayLevel
  totalMinutes: number
  title: string
  isPushupTest?: boolean
  isWeeklyCheck?: boolean
  /** Optional strength exercises metadata for logging sets & reps. */
  strengthExercises?: { name: string; target: string; sets: number }[]
  tasks: SessionTask[]
}

export interface Week {
  /** 1..12 for main weeks, 101..105 for Ramadan block weeks 1..5 */
  weekNumber: number
  /** Display label, e.g. "Week 1" or "Ramadan Week 1" */
  label: string
  phase: 1 | 2 | 3 | 'ramadan'
  phaseTitle: string
  isRamadan?: boolean
  isDeload?: boolean
  days: DaySession[]
}

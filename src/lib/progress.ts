import { PROGRAM } from '../data/program'
import type { Completion } from './useCompletions'
import { dayKey, type DayOverrideMode } from './useTrainingStore'

export function trainingDays(weekNumber: number) {
  const week = PROGRAM.find((w) => w.weekNumber === weekNumber)
  if (!week) return []
  return week.days.filter((d) => d.type !== 'rest')
}

export function weekProgress(
  weekNumber: number,
  completions: Completion[],
  userId?: string,
  dayOverrides: Record<string, DayOverrideMode> = {},
) {
  if (!userId) return 0
  const days = trainingDays(weekNumber)
  let totalTasks = 0
  let done = 0

  for (const d of days) {
    const override = dayOverrides[dayKey(weekNumber, d.id)]
    if (override === 'bad_day') {
      totalTasks += 1
      done += 1
      continue
    }
    totalTasks += d.tasks.length
    done += d.tasks.filter((t) =>
      completions.some(
        (c) => c.week_number === weekNumber && c.day_id === d.id && c.task_id === t.id && c.user_id === userId,
      ),
    ).length
  }

  return totalTasks === 0 ? 0 : done / totalTasks
}

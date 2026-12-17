import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { DEFAULT_EID_DATE, DEFAULT_RAMADAN_START } from './schedule'

export interface TrainingSettings {
  ramadanStartDate: string
  eidDate: string
}

export type DayOverrideMode = 'bad_day' | 'very_light'

export interface PushupMaxLog {
  date: string
  max: number
}

export interface WeeklyCheckLog {
  date: string
  weightKg?: number
  heelDistanceCm?: number
  videoFilmed?: boolean
}

export interface StrengthExerciseLog {
  exercise: string
  sets: string
}

export interface TrainingStoreData {
  settings: TrainingSettings
  dayOverrides: Record<string, DayOverrideMode>
  pushupMaxLogs: PushupMaxLog[]
  partnerPushupMaxLogs: PushupMaxLog[]
  weeklyCheckLogs: WeeklyCheckLog[]
  strengthLogs: Record<string, StrengthExerciseLog[]>
}

const DEFAULT_STORE: TrainingStoreData = {
  settings: {
    ramadanStartDate: DEFAULT_RAMADAN_START,
    eidDate: DEFAULT_EID_DATE,
  },
  dayOverrides: {},
  pushupMaxLogs: [],
  partnerPushupMaxLogs: [],
  weeklyCheckLogs: [],
  strengthLogs: {},
}

export function dayKey(weekNumber: number, dayId: string) {
  return `${weekNumber}:${dayId}`
}

function readStore(key: string): TrainingStoreData {
  if (typeof window === 'undefined') return DEFAULT_STORE
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return DEFAULT_STORE
    const parsed = JSON.parse(raw) as Partial<TrainingStoreData>
    return {
      settings: {
        ramadanStartDate: parsed.settings?.ramadanStartDate || DEFAULT_RAMADAN_START,
        eidDate: parsed.settings?.eidDate || DEFAULT_EID_DATE,
      },
      dayOverrides: parsed.dayOverrides ?? {},
      pushupMaxLogs: parsed.pushupMaxLogs ?? [],
      partnerPushupMaxLogs: parsed.partnerPushupMaxLogs ?? [],
      weeklyCheckLogs: parsed.weeklyCheckLogs ?? [],
      strengthLogs: parsed.strengthLogs ?? {},
    }
  } catch {
    return DEFAULT_STORE
  }
}

export function useTrainingStore() {
  const { user } = useAuth()
  const storageKey = `hitoff_store_${user?.id ?? 'guest'}`

  const [data, setData] = useState<TrainingStoreData>(() => readStore(storageKey))

  useEffect(() => {
    setData(readStore(storageKey))
  }, [storageKey])

  const persist = useCallback(
    (updater: (prev: TrainingStoreData) => TrainingStoreData) => {
      setData((prev) => {
        const next = updater(prev)
        try {
          localStorage.setItem(storageKey, JSON.stringify(next))
        } catch (err) {
          console.error('Failed to persist training store', err)
        }
        return next
      })
    },
    [storageKey],
  )

  const updateSettings = useCallback(
    (partial: Partial<TrainingSettings>) => {
      persist((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }))
    },
    [persist],
  )

  const setDayOverride = useCallback(
    (weekNumber: number, dayId: string, mode: DayOverrideMode | null) => {
      const k = dayKey(weekNumber, dayId)
      persist((prev) => {
        const nextOverrides = { ...prev.dayOverrides }
        if (mode === null) {
          delete nextOverrides[k]
        } else {
          nextOverrides[k] = mode
        }
        return { ...prev, dayOverrides: nextOverrides }
      })
    },
    [persist],
  )

  const getDayOverride = useCallback(
    (weekNumber: number, dayId: string): DayOverrideMode | null => {
      return data.dayOverrides[dayKey(weekNumber, dayId)] ?? null
    },
    [data.dayOverrides],
  )

  const logPushupMax = useCallback(
    (date: string, max: number) => {
      persist((prev) => {
        const filtered = prev.pushupMaxLogs.filter((l) => l.date !== date)
        const nextLogs = [...filtered, { date, max }].sort((a, b) => a.date.localeCompare(b.date))
        return { ...prev, pushupMaxLogs: nextLogs }
      })
    },
    [persist],
  )

  const logPartnerPushupMax = useCallback(
    (date: string, max: number) => {
      persist((prev) => {
        const filtered = prev.partnerPushupMaxLogs.filter((l) => l.date !== date)
        const nextLogs = [...filtered, { date, max }].sort((a, b) => a.date.localeCompare(b.date))
        return { ...prev, partnerPushupMaxLogs: nextLogs }
      })
    },
    [persist],
  )

  const logWeeklyCheck = useCallback(
    (entry: WeeklyCheckLog) => {
      persist((prev) => {
        const filtered = prev.weeklyCheckLogs.filter((l) => l.date !== entry.date)
        const nextLogs = [...filtered, entry].sort((a, b) => a.date.localeCompare(b.date))
        return { ...prev, weeklyCheckLogs: nextLogs }
      })
    },
    [persist],
  )

  const saveStrengthLog = useCallback(
    (weekNumber: number, dayId: string, logs: StrengthExerciseLog[]) => {
      const k = dayKey(weekNumber, dayId)
      persist((prev) => ({
        ...prev,
        strengthLogs: { ...prev.strengthLogs, [k]: logs },
      }))
    },
    [persist],
  )

  const latestPushupMax =
    data.pushupMaxLogs.length > 0 ? data.pushupMaxLogs[data.pushupMaxLogs.length - 1].max : null
  const dailyPushupTarget = latestPushupMax !== null ? Math.max(1, Math.round(latestPushupMax * 0.5)) : null

  const latestPartnerPushupMax =
    data.partnerPushupMaxLogs.length > 0 ? data.partnerPushupMaxLogs[data.partnerPushupMaxLogs.length - 1].max : null
  const partnerDailyPushupTarget =
    latestPartnerPushupMax !== null ? Math.max(1, Math.round(latestPartnerPushupMax * 0.5)) : null

  return {
    ...data,
    latestPushupMax,
    dailyPushupTarget,
    latestPartnerPushupMax,
    partnerDailyPushupTarget,
    updateSettings,
    setDayOverride,
    getDayOverride,
    logPushupMax,
    logPartnerPushupMax,
    logWeeklyCheck,
    saveStrengthLog,
  }
}


import type { DaySession, SessionTask, Week } from './types'

const PLACEHOLDER_ID = '_'

export const COMBO_LEGEND = [
  { num: '1', name: 'Jab' },
  { num: '2', name: 'Cross' },
  { num: '3', name: 'Lead hook' },
  { num: '4', name: 'Rear hook' },
  { num: '5', name: 'Lead uppercut' },
  { num: '6', name: 'Rear uppercut' },
]

export const SAFETY_NOTE =
  'Stop for chest pain, fainting, sharp pain or a headache. Check gym-day headaches with a doctor. Keep floor and clothes clean and cover sore skin (psoriasis).'

export const PROGRESSION_NOTE =
  'When you reach the top reps on every set, add books to your backpack, slow the lowering, or move to the harder version.'

// --- Shared Session Blocks ---

const warmup = (minutes: 5 | 6 = 6): SessionTask => {
  const is5 = minutes === 5
  const seg1 = is5 ? 90 : 120
  const seg2 = is5 ? 90 : 120
  const seg3 = is5 ? 120 : 120
  return {
    id: PLACEHOLDER_ID,
    label: `Warm-up (${minutes}:00)`,
    checklistGroup: 'main',
    description: is5
      ? 'Jump rope or jog (1:30) → arm/hip circles, leg swings (1:30) → shadow basics: stance, guard, footwork, jab, cross, teep (2:00).'
      : 'Jump rope or jog (2:00) → arm/hip circles, leg swings (2:00) → shadow basics: stance, guard, footwork, jab, cross, teep (2:00).',
    solo: {
      workSec: minutes * 60,
      restSec: 0,
      rounds: 1,
      label: `Warm-up — ${minutes} min`,
      segments: [
        { label: 'Jump rope or jog in place', sec: seg1 },
        { label: 'Arm & hip circles, leg swings', sec: seg2 },
        { label: 'Shadow basics: stance, guard, footwork, 1, 2, teep', sec: seg3 },
      ],
    },
  }
}

const wideSit = (minutes: 8 | 10 | 12 = 10): SessionTask => {
  if (minutes === 12) {
    return {
      id: PLACEHOLDER_ID,
      label: 'Long wide sit (12:00)',
      checklistGroup: 'widesit',
      description: 'Same wide-sit moves with longer, gentler holds: butterfly, frog stretch, seated straddle hinge on folded towel, leg lifts, upright straddle, slow breathing.',
      solo: {
        workSec: 12 * 60,
        restSec: 0,
        rounds: 1,
        label: 'Long wide sit — 12 min',
        segments: [
          { label: 'Butterfly (gentle hold, set 1)', sec: 60 },
          { label: 'Butterfly (gentle hold, set 2)', sec: 60 },
          { label: 'Frog stretch (set 1)', sec: 60 },
          { label: 'Frog stretch (set 2)', sec: 60 },
          { label: 'Seated straddle forward hinge on towel (set 1)', sec: 60 },
          { label: 'Seated straddle forward hinge on towel (set 2)', sec: 60 },
          { label: 'Seated straddle forward hinge on towel (set 3)', sec: 60 },
          { label: 'Straddle leg lifts (2 × 8 each side)', sec: 120 },
          { label: 'Upright straddle hold (2 × 45s)', sec: 90 },
          { label: 'Slow breathing & release', sec: 90 },
        ],
      },
    }
  }

  if (minutes === 8) {
    return {
      id: PLACEHOLDER_ID,
      label: 'Wide sit (8:00)',
      checklistGroup: 'widesit',
      description: 'Butterfly, frog stretch, seated straddle forward hinge (folded towel), straddle leg lifts, upright straddle hold, slow breathing.',
      solo: {
        workSec: 8 * 60,
        restSec: 0,
        rounds: 1,
        label: 'Wide sit — 8 min',
        segments: [
          { label: 'Butterfly (2 × 35s)', sec: 70 },
          { label: 'Frog stretch (2 × 35s)', sec: 70 },
          { label: 'Seated straddle forward hinge on towel (2 × 45s)', sec: 90 },
          { label: 'Straddle leg lifts (2 × 8 each side)', sec: 100 },
          { label: 'Upright straddle hold (2 × 25s)', sec: 50 },
          { label: 'Slow breathing & changeovers', sec: 100 },
        ],
      },
    }
  }

  return {
    id: PLACEHOLDER_ID,
    label: 'Wide sit (10:00)',
    checklistGroup: 'widesit',
    description:
      'Butterfly (2×45s) → Frog stretch (2×45s) → Seated straddle forward hinge on folded towel (3×45s) → Straddle leg lifts (2×8 each side) → Upright straddle hold (2×30s) → Slow breathing.',
    solo: {
      workSec: 10 * 60,
      restSec: 0,
      rounds: 1,
      label: 'Wide sit — 10 min',
      segments: [
        { label: 'Butterfly — set 1', sec: 45 },
        { label: 'Butterfly — set 2', sec: 45 },
        { label: 'Frog stretch — set 1', sec: 45 },
        { label: 'Frog stretch — set 2', sec: 45 },
        { label: 'Seated straddle forward hinge (towel) — set 1', sec: 45 },
        { label: 'Seated straddle forward hinge (towel) — set 2', sec: 45 },
        { label: 'Seated straddle forward hinge (towel) — set 3', sec: 45 },
        { label: 'Straddle leg lifts — 2 × 8 each side', sec: 105 },
        { label: 'Upright straddle hold — set 1', sec: 30 },
        { label: 'Upright straddle hold — set 2', sec: 30 },
        { label: 'Slow breathing & changeovers', sec: 120 },
      ],
    },
  }
}

const pushupsTask = (sets: number, isTest = false, isRamadan = false): SessionTask => {
  if (isTest) {
    return {
      id: PLACEHOLDER_ID,
      label: 'Push-up max test',
      checklistGroup: 'pushups',
      description:
        'Clean max reps in one set (replaces today\'s push-up sets). Log your result — your daily sets will use 50% of this max.',
      solo: {
        workSec: 120,
        restSec: 0,
        rounds: 1,
        label: 'Clean max test — stop when form breaks',
      },
    }
  }
  if (isRamadan) {
    return {
      id: PLACEHOLDER_ID,
      label: 'Push-ups (1:00)',
      checklistGroup: 'pushups',
      description: '1 set at 50% of your latest max (hands on a table if max is under 6).',
      solo: { workSec: 60, restSec: 0, rounds: 1, label: '1 easy-moderate set at 50% max' },
    }
  }
  return {
    id: PLACEHOLDER_ID,
    label: `Push-ups (${sets} sets)`,
    checklistGroup: 'pushups',
    description: `${sets} sets at 50% of your latest max, 45s rest. If your max is under 6, do them with hands on a table.`,
    solo: {
      workSec: 25,
      restSec: 45,
      rounds: sets,
      label: `${sets} sets at 50% max · 45s rest`,
    },
  }
}

function muayThaiDay(
  dayNumber: number,
  dayName: string,
  title: string,
  drill1: string,
  drill2: string,
  opts: { isDeload?: boolean; isPushupTest?: boolean } = {},
): DaySession {
  const roundsCount = opts.isDeload ? 4 : 5
  const pushupSets = opts.isDeload ? 3 : 4
  const shortDrill1 = drill1.split(':')[0].trim()
  const roundFocuses = [
    `R1: ${shortDrill1} — slow & clean form`,
    `R2: Combo — ${drill2}`,
    `R3: Mix 1-2 + ${shortDrill1}`,
    `R4: Crisp pace — ${drill2}`,
    `R5: Flow — ${shortDrill1} & ${drill2}`,
  ].slice(0, roundsCount)

  const drillCfg = (label: string): Pick<SessionTask, 'solo' | 'team'> => ({
    solo: {
      workSec: 5 * 60,
      restSec: 0,
      rounds: 1,
      label: `${label} — slow then normal speed (shadow or bag)`,
    },
    team: {
      workSec: 60,
      restSec: 0,
      rounds: 5,
      label: `${label} — swap caller/striker every minute (no contact without pads)`,
      roles: ['striking', 'calling'],
      swapEverySec: 60,
    },
  })

  const rawTasks: SessionTask[] = [
    warmup(6),
    {
      id: PLACEHOLDER_ID,
      label: `Drill 1: ${shortDrill1}`,
      checklistGroup: 'main',
      description: `${drill1}. 5:00 — start slow for clean mechanics, then normal speed.`,
      ...drillCfg('Drill 1'),
    },
    {
      id: PLACEHOLDER_ID,
      label: `Drill 2 (combo): ${drill2}`,
      checklistGroup: 'main',
      description: `Combo: ${drill2}. 5:00 — rhythm, balance, and guard return.`,
      ...drillCfg('Drill 2'),
    },
    {
      id: PLACEHOLDER_ID,
      label: `Rounds (${roundsCount} × 2:00): ${drill2}`,
      checklistGroup: 'main',
      description: `${roundsCount} × 2:00 work / 1:00 rest mixing ${shortDrill1} and ${drill2} (shadow or bag; no contact without pads).`,
      solo: {
        workSec: 2 * 60,
        restSec: 60,
        rounds: roundsCount,
        roundLabels: roundFocuses,
        label: `Shadow or bag — ${roundsCount} × 2:00 / 1:00 rest (keep kicks controlled)`,
      },
      team: {
        workSec: 2 * 60,
        restSec: 60,
        rounds: roundsCount,
        roundLabels: roundFocuses,
        label: `Partner calls & strikes — swap every 1:00 (no contact without proper pads)`,
        swapEverySec: 60,
        roles: ['striking', 'calling'],
      },
    },
    pushupsTask(pushupSets, opts.isPushupTest),
    wideSit(10),
  ]
  const tasks: SessionTask[] = rawTasks.map((t, i) => ({ ...t, id: `t${i}` }))

  return {
    id: dayName.toLowerCase(),
    dayNumber,
    dayName,
    type: 'muay_thai',
    level: 'Hard',
    totalMinutes: 45,
    title,
    isPushupTest: opts.isPushupTest,
    tasks,
  }
}

interface StrengthExerciseSpec {
  name: string
  target: string
  isPushup?: boolean
  oneSided?: boolean
}

function strengthDay(
  dayNumber: number,
  dayName: 'Tue' | 'Thu',
  variant: 'A' | 'B',
  exercises: StrengthExerciseSpec[],
  opts: { sets?: number; isRamadan?: boolean } = {},
): DaySession {
  const sets = opts.sets ?? 3
  const isRamadan = opts.isRamadan ?? false
  const warmupMin = isRamadan ? 5 : 6
  const wideSitMin = isRamadan ? 8 : 10
  const totalMinutes = isRamadan ? 30 : 45

  const exerciseTasks: SessionTask[] = exercises.map((ex) => ({
    id: PLACEHOLDER_ID,
    label: ex.name,
    checklistGroup: ex.isPushup ? 'pushups' : 'main',
    description: `${sets} sets × ${ex.target}. Rest 60–90s between sets; stop with ~2 good reps left.${
      ex.oneSided ? ' One-side move: do both sides, then rest 60s.' : ''
    }${ex.isPushup ? ' (Counts as today\'s push-ups.)' : ''}`,
    solo: {
      workSec: ex.oneSided ? 60 : 45,
      restSec: ex.oneSided ? 60 : 75,
      rounds: sets,
      label: `${sets} sets · ${ex.target}`,
    },
    team: {
      workSec: ex.oneSided ? 60 : 45,
      restSec: ex.oneSided ? 60 : 75,
      rounds: sets,
      label: `Side by side — ${sets} sets · ${ex.target}`,
    },
  }))

  const tasks: SessionTask[] = [warmup(warmupMin), ...exerciseTasks, wideSit(wideSitMin)].map((t, i) => ({
    ...t,
    id: `t${i}`,
  }))

  return {
    id: dayName.toLowerCase(),
    dayNumber,
    dayName,
    type: variant === 'A' ? 'strength_a' : 'strength_b',
    level: 'Medium',
    totalMinutes,
    title: `Strength ${variant} (${sets} sets)`,
    strengthExercises: exercises.map((e) => ({ name: e.name, target: e.target, sets })),
    tasks,
  }
}

const saturdayLight = (): DaySession => ({
  id: 'sat',
  dayNumber: 6,
  dayName: 'Sat',
  type: 'light',
  level: 'Light',
  totalMinutes: 30,
  title: 'Light — Walk / Shadow + Long Wide Sit',
  tasks: [
    {
      id: 't0',
      label: 'Easy walk or slow shadowboxing (15:00)',
      checklistGroup: 'main',
      description: 'Keep it conversational and relaxed — groove stance, footwork, and breathing.',
      solo: { workSec: 15 * 60, restSec: 0, rounds: 1, label: '15 min easy pace' },
    },
    {
      id: 't1',
      label: 'Push-ups (2 easy sets)',
      checklistGroup: 'pushups',
      description: '2 easy sets (~3:00 total). Leave plenty of reps in the tank.',
      solo: { workSec: 30, restSec: 60, rounds: 2, label: '2 easy sets · 60s rest' },
    },
    { ...wideSit(12), id: 't2' },
  ],
})

const sundayVeryLight = (isWeek12 = false): DaySession => ({
  id: 'sun',
  dayNumber: 7,
  dayName: 'Sun',
  type: 'very_light',
  level: 'Very light',
  totalMinutes: 10,
  title: isWeek12 ? 'Very Light + Final Program Check' : 'Very Light + Weekly Check',
  isPushupTest: isWeek12,
  isWeeklyCheck: true,
  tasks: [
    isWeek12
      ? { ...pushupsTask(1, true), id: 't0' }
      : {
          id: 't0',
          label: 'Push-ups (1 easy set)',
          checklistGroup: 'pushups',
          description: '1 easy set (1:00) just to stay crisp.',
          solo: { workSec: 60, restSec: 0, rounds: 1, label: '1 easy set' },
        },
    {
      id: 't1',
      label: 'Butterfly (2:00)',
      checklistGroup: 'widesit',
      description: 'Gentle butterfly stretch — 2 minutes, relaxed breathing.',
      solo: { workSec: 120, restSec: 0, rounds: 1, label: '2 min butterfly' },
    },
    {
      id: 't2',
      label: 'Gentle stretch (4:00)',
      checklistGroup: 'main',
      description: 'Easy full-body stretch — hips, hamstrings, shoulders.',
      solo: { workSec: 240, restSec: 0, rounds: 1, label: '4 min gentle stretch' },
    },
    {
      id: 't3',
      label: 'Slow breathing (3:00)',
      checklistGroup: 'main',
      description: '3 minutes of slow nasal breathing. Then log your weekly body weight & heel distance in wide sit.',
      solo: { workSec: 180, restSec: 0, rounds: 1, label: '3 min slow breathing' },
    },
  ],
})

// --- Strength Exercise Blocks by Phase ---

const STRENGTH_A_P1: StrengthExerciseSpec[] = [
  { name: 'Push-ups (knees or hands on table if needed)', target: '8–15 reps', isPushup: true },
  { name: 'Backpack squats', target: '10–20 reps' },
  { name: 'Backpack rows', target: '10–15 reps' },
  { name: 'Plank', target: '20–45 s' },
]

const STRENGTH_B_P1: StrengthExerciseSpec[] = [
  { name: 'Pike push-ups', target: '5–12 reps', isPushup: true },
  { name: 'Split squats', target: '8–12 each leg', oneSided: true },
  { name: 'Backpack Romanian deadlift', target: '10–15 reps' },
  { name: 'Glute bridges', target: '12–20 reps' },
]

const STRENGTH_A_P2: StrengthExerciseSpec[] = [
  { name: 'Push-ups (3 s lowering)', target: '8–15 reps', isPushup: true },
  { name: 'Heavier backpack squats (3 s lowering)', target: '10–20 reps' },
  { name: 'Heavier backpack rows (1 s pause)', target: '10–15 reps' },
  { name: 'Plank with shoulder taps', target: '20–45 s' },
]

const STRENGTH_B_P2: StrengthExerciseSpec[] = [
  { name: 'Pike push-ups (3 s lowering)', target: '5–12 reps', isPushup: true },
  { name: 'Split squats with backpack', target: '8–12 each leg', oneSided: true },
  { name: 'Heavier Romanian deadlift', target: '10–15 reps' },
  { name: 'Single-leg glute bridges', target: '8–15 each leg', oneSided: true },
]

const STRENGTH_A_P3: StrengthExerciseSpec[] = [
  { name: 'Feet-raised push-ups on a sturdy step', target: '6–15 reps', isPushup: true },
  { name: 'Backpack squats (2 s pause at bottom)', target: '10–20 reps' },
  { name: 'One-arm backpack rows', target: '8–15 each side', oneSided: true },
  { name: 'Side plank', target: '20–40 s each side', oneSided: true },
]

const STRENGTH_B_P3: StrengthExerciseSpec[] = [
  { name: 'Feet-raised pike push-ups', target: '4–10 reps', isPushup: true },
  { name: 'Bulgarian split squats (rear foot on chair)', target: '6–12 each leg', oneSided: true },
  { name: 'Single-leg Romanian deadlift with backpack', target: '8–12 each leg', oneSided: true },
  { name: 'Single-leg glute bridges', target: '10–15 each leg', oneSided: true },
]

// --- Ramadan Block Helper ---

function ramadanMuayThaiDay(dayNumber: number, dayName: 'Mon' | 'Wed' | 'Fri', focus: string): DaySession {
  const ramadanRounds = [
    `R1: Controlled ${focus} basics`,
    `R2: Smooth combo flow (${focus})`,
    `R3: Light defence & rhythm (${focus})`,
  ]
  const rawTasks: SessionTask[] = [
    warmup(5),
    {
      id: PLACEHOLDER_ID,
      label: `Weeks 5–7 drills: ${focus} (8:00)`,
      checklistGroup: 'main',
      description: `Review ${focus} drills from weeks 5–7 at a controlled pace. Train after iftar once food has settled.`,
      solo: { workSec: 8 * 60, restSec: 0, rounds: 1, label: '8 min controlled drills' },
      team: {
        workSec: 60,
        restSec: 0,
        rounds: 8,
        label: 'Swap caller/striker every minute',
        swapEverySec: 60,
        roles: ['striking', 'calling'],
      },
    },
    {
      id: PLACEHOLDER_ID,
      label: `Rounds (3 × 2:00): ${focus}`,
      checklistGroup: 'main',
      description: `3 rounds × 2:00 work / 1:00 rest focusing on ${focus}. Stop if dizzy, faint, or a headache starts.`,
      solo: {
        workSec: 2 * 60,
        restSec: 60,
        rounds: 3,
        roundLabels: ramadanRounds,
        label: '3 × 2:00 / 1:00 rest',
      },
      team: {
        workSec: 2 * 60,
        restSec: 60,
        rounds: 3,
        roundLabels: ramadanRounds,
        label: 'Swap caller/striker every 1:00',
        swapEverySec: 60,
        roles: ['striking', 'calling'],
      },
    },
    pushupsTask(1, false, true),
    wideSit(8),
  ]
  const tasks: SessionTask[] = rawTasks.map((t, i) => ({ ...t, id: `t${i}` }))

  return {
    id: dayName.toLowerCase(),
    dayNumber,
    dayName,
    type: 'muay_thai',
    level: 'Medium',
    totalMinutes: 30,
    title: `Ramadan Muay Thai: ${focus}`,
    tasks,
  }
}

const ramadanSaturday = (): DaySession => ({
  id: 'sat',
  dayNumber: 6,
  dayName: 'Sat',
  type: 'light',
  level: 'Light',
  totalMinutes: 15,
  title: 'Ramadan Light — Wide Sit & Easy Push-ups',
  tasks: [
    {
      id: 't0',
      label: 'Easy push-ups (2 min)',
      checklistGroup: 'pushups',
      description: '1–2 very easy sets.',
      solo: { workSec: 120, restSec: 0, rounds: 1, label: 'Easy push-ups' },
    },
    {
      id: 't1',
      label: 'Wide sit (13:00)',
      checklistGroup: 'widesit',
      description: 'Gentle wide sit flow — butterfly, frog, seated straddle, slow breathing.',
      solo: { workSec: 13 * 60, restSec: 0, rounds: 1, label: '13 min gentle wide sit' },
    },
  ],
})

function ramadanWeek(ramadanNum: number): Week {
  return {
    weekNumber: 100 + ramadanNum,
    label: `Ramadan ${ramadanNum}`,
    phase: 'ramadan',
    phaseTitle: 'Ramadan Block — Maintain & Recover',
    isRamadan: true,
    days: [
      ramadanMuayThaiDay(1, 'Mon', 'Knees & Elbows'),
      strengthDay(2, 'Tue', 'A', STRENGTH_A_P2, { sets: 2, isRamadan: true }),
      ramadanMuayThaiDay(3, 'Wed', 'Kicks & Teep'),
      strengthDay(4, 'Thu', 'B', STRENGTH_B_P2, { sets: 2, isRamadan: true }),
      ramadanMuayThaiDay(5, 'Fri', 'Defence & Counters'),
      ramadanSaturday(),
      sundayVeryLight(false),
    ],
  }
}

export const EID_REST_DAY: DaySession = {
  id: 'eid',
  dayNumber: 0,
  dayName: 'Eid',
  type: 'rest',
  level: 'Rest',
  totalMinutes: 0,
  title: 'Eid Mubarak — Rest Day',
  tasks: [
    {
      id: 't0',
      label: 'Eid rest & celebration',
      checklistGroup: 'main',
      description: 'Rest day for Eid. Enjoy the day and resume 30-min sessions tomorrow.',
    },
  ],
}

export const VERY_LIGHT_FALLBACK: DaySession = {
  ...sundayVeryLight(false),
  id: 'very-light-override',
  title: 'Switched to Very Light (10:00)',
}

// --- Full 17-Week (119-Day) Curriculum ---

const P1 = 'Phase 1 — New strikes and defence'
const P2 = 'Phase 2 — Knees, elbows, counters'
const P3 = 'Phase 3 — Chains and angles'

export const PROGRAM: Week[] = [
  // Week 1
  {
    weekNumber: 1,
    label: 'Week 1',
    phase: 1,
    phaseTitle: P1,
    days: [
      muayThaiDay(
        1,
        'Mon',
        'Hands: Lead Hook (3) & 1-2-3',
        'Lead hook (3): lead-hand punch (left hand if orthodox) — pivot lead foot and hip, keep elbow level with fist at chin height',
        '1-2-3',
        { isPushupTest: true },
      ),
      strengthDay(2, 'Tue', 'A', STRENGTH_A_P1),
      muayThaiDay(
        3,
        'Wed',
        'Kicks: Rear Roundhouse & 1-Rear Kick',
        'Rear roundhouse: pivot, turn the hip over, hit with the shin',
        '1-rear kick',
      ),
      strengthDay(4, 'Thu', 'B', STRENGTH_B_P1),
      muayThaiDay(
        5,
        'Fri',
        'Defence: High Guard, Parry & Return 2',
        'High guard block and parry',
        'Parry the jab, return 2',
      ),
      saturdayLight(),
      sundayVeryLight(),
    ],
  },
  // Week 2
  {
    weekNumber: 2,
    label: 'Week 2',
    phase: 1,
    phaseTitle: P1,
    days: [
      muayThaiDay(
        1,
        'Mon',
        'Hands: Rear Uppercut (6) & 1-6-3',
        'Rear uppercut (6): small knee dip, drive up, stay compact',
        '1-6-3',
      ),
      strengthDay(2, 'Tue', 'A', STRENGTH_A_P1),
      muayThaiDay(
        3,
        'Wed',
        'Kicks: Lead Roundhouse & 1-2-Lead Kick',
        'Lead roundhouse: quick step, then turn the hip',
        '1-2-lead kick',
      ),
      strengthDay(4, 'Thu', 'B', STRENGTH_B_P1),
      muayThaiDay(
        5,
        'Fri',
        'Defence: Low Kick Check & Return 2-3',
        'Check a low kick with the shin, both legs',
        'Check, then 2-3',
      ),
      saturdayLight(),
      sundayVeryLight(),
    ],
  },
  // Week 3
  {
    weekNumber: 3,
    label: 'Week 3',
    phase: 1,
    phaseTitle: P1,
    days: [
      muayThaiDay(
        1,
        'Mon',
        'Hands: Lead Uppercut (5), Rear Hook (4) & 1-2-5-4',
        'Lead uppercut (5) and rear hook (4)',
        '1-2-5-4',
        { isPushupTest: true },
      ),
      strengthDay(2, 'Tue', 'A', STRENGTH_A_P1),
      muayThaiDay(
        3,
        'Wed',
        'Kicks: Body/Low Roundhouse & 2-3-Rear Low Kick',
        'Body and low roundhouse',
        '2-3-rear low kick',
      ),
      strengthDay(4, 'Thu', 'B', STRENGTH_B_P1),
      muayThaiDay(
        5,
        'Fri',
        'Defence: Catch/Block Hooks & Return 3-2',
        'Catch and block against hooks',
        'Block hook, return 3-2',
      ),
      saturdayLight(),
      sundayVeryLight(),
    ],
  },
  // Week 4
  {
    weekNumber: 4,
    label: 'Week 4',
    phase: 1,
    phaseTitle: P1,
    days: [
      muayThaiDay(
        1,
        'Mon',
        'Hands: Head/Body Hooks & 1-2-3-2',
        'Hook variations: head and body',
        '1-2-3-2',
      ),
      strengthDay(2, 'Tue', 'A', STRENGTH_A_P1),
      muayThaiDay(
        3,
        'Wed',
        'Kicks: Kick Off Punches & 3-2-Lead Kick',
        'Kick off each punch: rhythm and balance',
        '3-2-lead kick',
      ),
      strengthDay(4, 'Thu', 'B', STRENGTH_B_P1),
      muayThaiDay(
        5,
        'Fri',
        'Defence: Body Kick Check & 2-3-Rear Kick',
        'Block or check body kicks',
        'Check, 2-3-rear kick',
      ),
      saturdayLight(),
      sundayVeryLight(),
    ],
  },
  // Week 5
  {
    weekNumber: 5,
    label: 'Week 5',
    phase: 2,
    phaseTitle: P2,
    days: [
      muayThaiDay(
        1,
        'Mon',
        'Knees: Straight/Curved Knee & 1-2-Rear Knee',
        'Straight and curved knee',
        '1-2-rear knee',
        { isPushupTest: true },
      ),
      strengthDay(2, 'Tue', 'A', STRENGTH_A_P2),
      muayThaiDay(
        3,
        'Wed',
        'Knees: Step Lead Knee & Teep, 2-Rear Knee',
        'Lead knee with a step',
        'Teep, then 2-rear knee',
      ),
      strengthDay(4, 'Thu', 'B', STRENGTH_B_P2),
      muayThaiDay(
        5,
        'Fri',
        'Defence: Slip Left/Right & Slip, 2-3',
        'Slip left and right',
        'Slip, 2-3',
      ),
      saturdayLight(),
      sundayVeryLight(),
    ],
  },
  // Week 6
  {
    weekNumber: 6,
    label: 'Week 6',
    phase: 2,
    phaseTitle: P2,
    days: [
      muayThaiDay(
        1,
        'Mon',
        'Elbows: Horizontal Elbow & 1-2-Rear Elbow',
        'Horizontal elbow, lead and rear',
        '1-2-rear elbow',
      ),
      strengthDay(2, 'Tue', 'A', STRENGTH_A_P2),
      muayThaiDay(
        3,
        'Wed',
        'Elbows: Uppercut/Downward Elbow & 3-Rear Elbow',
        'Uppercut elbow and downward elbow',
        '3-rear elbow',
      ),
      strengthDay(4, 'Thu', 'B', STRENGTH_B_P2),
      muayThaiDay(
        5,
        'Fri',
        'Defence: Pull Back & 2-3-Rear Kick',
        'Pull back from straight punches',
        'Pull, 2-3-rear kick',
      ),
      saturdayLight(),
      sundayVeryLight(),
    ],
  },
  // Week 7
  {
    weekNumber: 7,
    label: 'Week 7',
    phase: 2,
    phaseTitle: P2,
    days: [
      muayThaiDay(
        1,
        'Mon',
        'Entries: Knee & Elbow Entries & 1-Knee-Elbow',
        'Knee and elbow entries',
        '1-knee-elbow',
        { isPushupTest: true },
      ),
      strengthDay(2, 'Tue', 'A', STRENGTH_A_P2),
      muayThaiDay(
        3,
        'Wed',
        'Teep: Stop a Kick / Step In & Teep, 1-2',
        'Teep to stop a kick or step in',
        'Teep, 1-2',
      ),
      strengthDay(4, 'Thu', 'B', STRENGTH_B_P2),
      muayThaiDay(
        5,
        'Fri',
        'Defence: Counter the Kick & Check, 2-3-2',
        'Counter the kick',
        'Check, 2-3-2',
      ),
      saturdayLight(),
      sundayVeryLight(),
    ],
  },
  // Ramadan Block (5 weeks: 101..105)
  ramadanWeek(1),
  ramadanWeek(2),
  ramadanWeek(3),
  ramadanWeek(4),
  ramadanWeek(5),
  // Week 8 (Return week, easier)
  {
    weekNumber: 8,
    label: 'Week 8',
    phase: 2,
    phaseTitle: `${P2} (Return Week)`,
    isDeload: true,
    days: [
      muayThaiDay(1, 'Mon', 'Return: Knees & 1-2-Knee', 'Review: knees', '1-2-knee', { isDeload: true }),
      strengthDay(2, 'Tue', 'A', STRENGTH_A_P2, { sets: 2 }),
      muayThaiDay(3, 'Wed', 'Return: Elbows & 1-2-Elbow', 'Review: elbows', '1-2-elbow', { isDeload: true }),
      strengthDay(4, 'Thu', 'B', STRENGTH_B_P2, { sets: 2 }),
      muayThaiDay(5, 'Fri', 'Return: Block, Check, Slip & 2-3', 'Review: block, check, slip', 'Defend, then 2-3', {
        isDeload: true,
      }),
      saturdayLight(),
      sundayVeryLight(),
    ],
  },
  // Week 9
  {
    weekNumber: 9,
    label: 'Week 9',
    phase: 3,
    phaseTitle: P3,
    days: [
      muayThaiDay(
        1,
        'Mon',
        'Chains: 4-Strike Chains & 1-2-3-Rear Kick',
        '4-strike chains',
        '1-2-3-rear kick',
        { isPushupTest: true },
      ),
      strengthDay(2, 'Tue', 'A', STRENGTH_A_P3),
      muayThaiDay(
        3,
        'Wed',
        'Kicks: Switch Kick & 1-2-Switch Kick',
        'Switch kick: quick foot switch, then lead kick',
        '1-2-switch kick',
      ),
      strengthDay(4, 'Thu', 'B', STRENGTH_B_P3),
      muayThaiDay(
        5,
        'Fri',
        'Angles: Angle Step L/R & 1-2, Step Off, 2',
        'Angle step left and right after a combination',
        '1-2, step off, 2',
      ),
      saturdayLight(),
      sundayVeryLight(),
    ],
  },
  // Week 10
  {
    weekNumber: 10,
    label: 'Week 10',
    phase: 3,
    phaseTitle: P3,
    days: [
      muayThaiDay(
        1,
        'Mon',
        'Chains: 5-Strike Chains & 1-2-3-2-Lead Kick',
        '5-strike chains',
        '1-2-3-2-lead kick',
      ),
      strengthDay(2, 'Tue', 'A', STRENGTH_A_P3),
      muayThaiDay(
        3,
        'Wed',
        'Kicks: Switch Kick Off Punches & 3-2-Switch Kick',
        'Switch kick off punches',
        '3-2-switch kick',
      ),
      strengthDay(4, 'Thu', 'B', STRENGTH_B_P3),
      muayThaiDay(
        5,
        'Fri',
        'Angles: Counter & Leave on Angle',
        'Counter and leave on an angle',
        'Parry, 2-3, step off, rear kick',
      ),
      saturdayLight(),
      sundayVeryLight(),
    ],
  },
  // Week 11
  {
    weekNumber: 11,
    label: 'Week 11',
    phase: 3,
    phaseTitle: P3,
    days: [
      muayThaiDay(
        1,
        'Mon',
        'Chains: 6-Strike Chains & 1-2-5-2-Knee-Elbow',
        '6-strike chains',
        '1-2-5-2-knee-elbow',
        { isPushupTest: true },
      ),
      strengthDay(2, 'Tue', 'A', STRENGTH_A_P3),
      muayThaiDay(
        3,
        'Wed',
        'Kicks: Mix Levels & 1-2-Low Kick-3-2',
        'Mix head, body and low targets',
        '1-2-low kick-3-2',
      ),
      strengthDay(4, 'Thu', 'B', STRENGTH_B_P3),
      muayThaiDay(
        5,
        'Fri',
        'Defence: Defend & Counter at Speed',
        'Defend and counter at speed',
        'Check, 2-3-2-knee',
      ),
      saturdayLight(),
      sundayVeryLight(),
    ],
  },
  // Week 12
  {
    weekNumber: 12,
    label: 'Week 12',
    phase: 3,
    phaseTitle: P3,
    days: [
      muayThaiDay(
        1,
        'Mon',
        'Flow: Best Combinations & 1-2-3-2-Switch Kick',
        'Free flow: your best combinations',
        '1-2-3-2-switch kick',
      ),
      strengthDay(2, 'Tue', 'A', STRENGTH_A_P3),
      muayThaiDay(
        3,
        'Wed',
        'Flow: Kicks, Knees, Elbows & Teep-2-Knee-Elbow',
        'Free flow: kicks, knees and elbows',
        'Teep-2-knee-elbow',
      ),
      strengthDay(4, 'Thu', 'B', STRENGTH_B_P3),
      muayThaiDay(
        5,
        'Fri',
        'Final Flow & Filmed Round',
        'Final flow and filmed round',
        'Freestyle: defend, counter, angle',
      ),
      saturdayLight(),
      sundayVeryLight(true),
    ],
  },
]

export const TOTAL_WEEKS = PROGRAM.length

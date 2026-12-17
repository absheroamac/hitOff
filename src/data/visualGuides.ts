export interface VisualStep {
  stepNumber: number
  label: string
  imageUrl: string
  cue: string
}

export interface VisualGuide {
  id: string
  title: string
  imageUrl: string
  images?: string[]
  steps?: VisualStep[]
  keyFocus: string
  cues: string[]
}

export const VISUAL_GUIDES: Record<string, VisualGuide> = {
  warmup_protocol: {
    id: 'warmup_protocol',
    title: 'Warm-up — Jump Rope, Mobility & Shadow Basics',
    imageUrl: '/guides/warmup_mobility.jpg',
    steps: [
      {
        stepNumber: 1,
        label: 'Jump rope or jog in place',
        imageUrl: '/guides/warmup_mobility.jpg',
        cue: 'Stay light on the balls of your feet with relaxed shoulders and steady breathing.',
      },
      {
        stepNumber: 2,
        label: 'Arm & hip circles, leg swings',
        imageUrl: '/guides/warmup_mobility.jpg',
        cue: 'Move through full comfortable range to warm hips, shoulders, and ankles.',
      },
      {
        stepNumber: 3,
        label: 'Shadow basics (stance, 1, 2, teep)',
        imageUrl: '/guides/stance_guard.jpg',
        cue: 'Groove balanced Muay Thai stance, footwork, jab, cross, and teep at 40% pace.',
      },
    ],
    keyFocus: 'Raise body temperature and prime shoulders, hips, and footwork before hard rounds.',
    cues: [
      'Keep shoulders loose during jump rope or jogging',
      'Open hips with controlled front-to-back and side-to-side leg swings',
      'Return hands straight to cheekbones on every shadow strike',
    ],
  },

  wide_sit_protocol: {
    id: 'wide_sit_protocol',
    title: 'Wide Sit — Hip & Adductor Mobility Flow',
    imageUrl: '/guides/wide_sit.jpg',
    steps: [
      {
        stepNumber: 1,
        label: 'Butterfly (2 × 45s)',
        imageUrl: '/guides/wide_sit.jpg',
        cue: 'Soles together, tall spine, gently press knees toward the floor on each exhale.',
      },
      {
        stepNumber: 2,
        label: 'Frog stretch (2 × 45s)',
        imageUrl: '/guides/wide_sit.jpg',
        cue: 'Knees wide, shins parallel, ease hips back gently without arching your lower back.',
      },
      {
        stepNumber: 3,
        label: 'Seated straddle forward hinge (3 × 45s)',
        imageUrl: '/guides/wide_sit.jpg',
        cue: 'Sit on a folded towel so your pelvis tips forward; hinge from the hips, not the waist.',
      },
      {
        stepNumber: 4,
        label: 'Straddle leg lifts & upright hold',
        imageUrl: '/guides/wide_sit.jpg',
        cue: 'Lift each straight leg gently (2 × 8/side), then sit tall in wide straddle for 2 × 30s.',
      },
    ],
    keyFocus: 'Hinge from the pelvis on a folded towel and relax into each stretch on slow exhales.',
    cues: [
      'Never force sharp knee or groin pain — aim for steady moderate tension',
      'Keep toes pointing up during seated straddle hinges',
      'Measure heel distance warm on Sunday checks',
    ],
  },

  pushups_guide: {
    id: 'pushups_guide',
    title: 'Push-ups — 50% Max Sets & Progressions',
    imageUrl: '/guides/pushups.jpg',
    keyFocus: 'Body in one rigid line from heels to crown, elbows angled ~45° to ribs.',
    cues: [
      'Brace abs and glutes before lowering so hips never sag',
      'If your latest clean max is under 6, place hands on a sturdy table or counter',
      'On tempo days (3s lowering) or feet-raised sets, control every inch down',
    ],
  },

  strength_squat_hinge: {
    id: 'strength_squat_hinge',
    title: 'Home Strength — Squats, Split Squats & Hinges',
    imageUrl: '/guides/strength_home.jpg',
    keyFocus: 'Stop with ~2 good reps left in the tank; load your backpack heavier when you hit top reps.',
    cues: [
      'Backpack squats / split squats: keep torso tall and drive through whole foot',
      'Backpack Romanian deadlift: push hips straight back with flat spine, feel hamstring tension',
      'One-side moves: complete both sides before taking your 60s rest',
    ],
  },

  strength_upper_core: {
    id: 'strength_upper_core',
    title: 'Home Strength — Backpack Rows, Pike Push-ups & Plank',
    imageUrl: '/guides/strength_home.jpg',
    keyFocus: 'Controlled lowering, full range, and braced midline throughout every set.',
    cues: [
      'Backpack / one-arm rows: pull elbow toward hip and squeeze shoulder blade for 1s',
      'Pike push-ups: hips high in an inverted V, lower crown of head forward of hands',
      'Plank / side plank / shoulder taps: keep hips square without twisting',
    ],
  },

  muay_thai_hooks_uppercuts: {
    id: 'muay_thai_hooks_uppercuts',
    title: 'Muay Thai Punches — Hooks, Uppercuts & Chains',
    imageUrl: '/guides/muay_thai_hooks_defence.jpg',
    steps: [
      {
        stepNumber: 1,
        label: 'Lead & Rear Hooks (3, 4) — Hand Punch',
        imageUrl: '/guides/muay_thai_hooks_defence.jpg',
        cue: 'Punch with your lead hand (left if orthodox) at chin height; pivot lead foot and hip with elbow level to fist.',
      },
      {
        stepNumber: 2,
        label: 'Lead & Rear Uppercuts (5, 6)',
        imageUrl: '/guides/boxing_jab.jpg',
        cue: 'Small knee dip, drive upward from hips and legs while keeping punches tight to center.',
      },
    ],
    keyFocus: 'Power comes from foot pivot and hip rotation—keep opposite hand guarding your chin.',
    cues: [
      'Combo numbers: 1 jab, 2 cross, 3 lead hook, 4 rear hook, 5 lead uppercut, 6 rear uppercut',
      'Start Drill 1 slow for clean mechanics before building to normal speed',
      'Reset stance and balance smoothly after the final strike in a chain',
    ],
  },

  muay_thai_kicks: {
    id: 'muay_thai_kicks',
    title: 'Muay Thai Kicks — Roundhouse, Switch Kick & Teep',
    imageUrl: '/guides/kickboxing_combo.jpg',
    keyFocus: 'Pivot standing foot and turn hip over; stay controlled in the air without snapping the knee.',
    cues: [
      'Rear & lead roundhouse: open standing foot, swing hip through, strike with lower shin',
      'Switch kick: quick compact foot switch before driving lead hip through',
      'Teep (push kick): chamber knee high and drive ball of foot/heel straight through hip level',
    ],
  },

  muay_thai_knees_elbows: {
    id: 'muay_thai_knees_elbows',
    title: 'Muay Thai Close-Range — Knees & Elbows',
    imageUrl: '/guides/muay_thai_knees_elbows.jpg',
    keyFocus: 'Drive hips forward on knees and rotate torso tightly behind compact elbows.',
    cues: [
      'Straight/step knee: rise onto ball of standing foot, pull hands back slightly, drive knee forward',
      'Horizontal & uppercut elbows: slice with sharp forearm point near elbow, keep other hand high',
      'Downward elbow: step slightly inside and drop weight vertically through target',
    ],
  },

  muay_thai_defence: {
    id: 'muay_thai_defence',
    title: 'Muay Thai Defence — High Guard, Parry, Check, Slip & Angles',
    imageUrl: '/guides/muay_thai_hooks_defence.jpg',
    steps: [
      {
        stepNumber: 1,
        label: 'High Guard, Parry & Slip',
        imageUrl: '/guides/muay_thai_hooks_defence.jpg',
        cue: 'Cover temple tightly on hook blocks, flick small parry for jabs, or slip just outside centerline.',
      },
      {
        stepNumber: 2,
        label: 'Shin Check & Footwork Angle',
        imageUrl: '/guides/footwork_step_drag.jpg',
        cue: 'Lift shin angled slightly outward to meet low/body kicks; step off at 45° after combos.',
      },
    ],
    keyFocus: 'Defend cleanly without losing balance so you can counter immediately.',
    cues: [
      'Keep eyes locked on opponent’s chest/shoulders behind your high guard',
      'Pull-back: shift weight smoothly to rear leg just out of range, then fire back',
      'Angle step: pivot off the centerline after your last punch so you aren’t standing in front',
    ],
  },

  muay_thai_rounds: {
    id: 'muay_thai_rounds',
    title: 'Muay Thai Rounds — Shadow, Bag & Partner Calls',
    imageUrl: '/guides/pad_drill_jab.jpg',
    keyFocus: 'Link today’s Drill 1 and Drill 2 fluidly; in Team mode swap caller & striker every 60s.',
    cues: [
      'Solo: shadowbox or work a heavy bag; keep kicks controlled in the air',
      'Team: one calls numbers/combos, one strikes — no contact without proper pads',
      'Use 1:00 rest to breathe deeply through your nose and reset posture',
    ],
  },

  easy_recovery: {
    id: 'easy_recovery',
    title: 'Active Recovery — Easy Walk, Stretch & Breathing',
    imageUrl: '/guides/wide_sit.jpg',
    keyFocus: 'Keep effort gentle and restorative—leave feeling fresher than when you started.',
    cues: [
      'Saturday walk or slow shadowboxing should feel conversational and relaxed',
      'Sunday slow breathing: 4s nasal inhale, 6s calm exhale',
      'Measure body weight and wide-sit heel distance warm at the same time each Sunday',
    ],
  },
}

/**
 * Resolves the exact visual guide for every Muay Thai, Strength, Wide Sit, and Recovery task.
 */
export function getVisualGuideForTask(label: string, description: string): VisualGuide {
  const l = label.toLowerCase()
  const text = `${label} ${description}`.toLowerCase()

  // 1. Warm-up
  if (l.includes('warm-up') || l.includes('warmup')) {
    return VISUAL_GUIDES.warmup_protocol
  }

  // 2. Wide Sit & Recovery Stretches
  if (
    l.includes('wide sit') ||
    l.includes('butterfly') ||
    l.includes('gentle stretch') ||
    l.includes('slow breathing')
  ) {
    return l.includes('gentle stretch') || l.includes('slow breathing')
      ? VISUAL_GUIDES.easy_recovery
      : VISUAL_GUIDES.wide_sit_protocol
  }
  if (l.includes('easy walk') || l.includes('eid rest')) {
    return VISUAL_GUIDES.easy_recovery
  }

  // 3. Push-ups & Pike push-ups
  if (l.includes('pike push-up')) {
    return VISUAL_GUIDES.strength_upper_core
  }
  if (l.includes('push-up')) {
    return VISUAL_GUIDES.pushups_guide
  }

  // 4. Home Strength Exercises
  if (l.includes('squat') || l.includes('deadlift') || l.includes('glute bridge')) {
    return VISUAL_GUIDES.strength_squat_hinge
  }
  if (l.includes('row') || l.includes('plank')) {
    return VISUAL_GUIDES.strength_upper_core
  }

  // 5. Muay Thai Rounds
  if (l.startsWith('rounds')) {
    return VISUAL_GUIDES.muay_thai_rounds
  }

  // 6. Muay Thai Hooks & Uppercuts (check label first so words like "elbow level" or "knee dip" in descriptions don't misroute!)
  if (
    l.includes('lead hook') ||
    l.includes('rear hook') ||
    l.includes('hook variations') ||
    l.includes('uppercut') ||
    l.includes('strike chains')
  ) {
    return VISUAL_GUIDES.muay_thai_hooks_uppercuts
  }

  // 7. Muay Thai Defence & Angles
  if (
    text.includes('parry') ||
    text.includes('high guard') ||
    text.includes('catch and block') ||
    text.includes('check') ||
    text.includes('slip') ||
    text.includes('pull back') ||
    text.includes('pull,') ||
    text.includes('defend') ||
    text.includes('defence') ||
    text.includes('counter the kick') ||
    text.includes('angle') ||
    text.includes('step off')
  ) {
    return VISUAL_GUIDES.muay_thai_defence
  }

  // 8. Muay Thai Close-Range (Knees & Elbows)
  if (text.includes('knee') || text.includes('elbow')) {
    return VISUAL_GUIDES.muay_thai_knees_elbows
  }

  // 9. Muay Thai Kicks & Teep
  if (text.includes('kick') || text.includes('roundhouse') || text.includes('teep') || text.includes('switch')) {
    return VISUAL_GUIDES.muay_thai_kicks
  }

  // 10. Muay Thai Combos & Free Flow fallback
  return VISUAL_GUIDES.muay_thai_hooks_uppercuts
}

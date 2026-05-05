export type DayType = 'long_run' | 'hard' | 'strength' | 'easy' | 'recovery' | 'race' | 'rest'
export type Phase = 1 | 2 | 3 | 4

export interface Exercise {
  name: string
  sets?: number
  reps?: string
  rest?: string
  notes?: string
}

export interface RunDetails {
  type: string
  targetDistance?: string
  targetPace?: string
  warmup?: string
  notes?: string
}

export interface Session {
  type: 'run' | 'strength' | 'rest' | 'mobility'
  label: string
  exercises?: Exercise[]
  runDetails?: RunDetails
}

export interface PlanDay {
  week: number
  day: number        // 1=Mon ... 7=Sun
  date: string       // "YYYY-MM-DD"
  dayType: DayType
  phase: Phase
  cmjTestDay?: boolean
  am: Session | null
  pm: Session | null
}

// ─── Warm-up Protocols ────────────────────────────────────────────────────────
const strengthWarmup: Exercise[] = [
  { name: 'Hip Flexor Stretch', sets: 2, reps: '30s each', notes: 'Dynamic' },
  { name: 'Leg Swings', sets: 2, reps: '10 each' },
  { name: 'Glute Bridges', sets: 2, reps: '15' },
  { name: 'Band Clams', sets: 2, reps: '15 each' },
]

// ─── Common Strength Sessions ─────────────────────────────────────────────────
const fullBodyA: Exercise[] = [
  { name: 'Back Squat', sets: 4, reps: '5', rest: '3 min', notes: 'RPE 7-8' },
  { name: 'Romanian Deadlift', sets: 3, reps: '8', rest: '2 min' },
  { name: 'Single-Leg Press', sets: 3, reps: '10 each', rest: '90s' },
  { name: 'Step-Up with KB', sets: 3, reps: '10 each', rest: '90s' },
  { name: 'Copenhagen Plank', sets: 3, reps: '20s each', rest: '60s' },
  { name: 'Calf Raises', sets: 3, reps: '20', rest: '60s' },
]

const fullBodyB: Exercise[] = [
  { name: 'Trap Bar Deadlift', sets: 4, reps: '5', rest: '3 min', notes: 'RPE 7-8' },
  { name: 'Bulgarian Split Squat', sets: 3, reps: '8 each', rest: '2 min' },
  { name: 'Hip Thrust', sets: 3, reps: '12', rest: '90s' },
  { name: 'Lateral Band Walk', sets: 3, reps: '15 each', rest: '60s' },
  { name: 'Dead Bug', sets: 3, reps: '8 each', rest: '60s' },
  { name: 'Eccentric Calf Raise', sets: 3, reps: '15', rest: '60s' },
]

const powerSession: Exercise[] = [
  { name: 'Box Jump', sets: 4, reps: '5', rest: '2 min', notes: 'Max height, full reset' },
  { name: 'Broad Jump', sets: 4, reps: '4', rest: '2 min' },
  { name: 'Hex Bar Jump Squat', sets: 3, reps: '5', rest: '2 min' },
  { name: 'Depth Drop', sets: 3, reps: '5', rest: '90s' },
  { name: 'Banded Hip Thrust', sets: 3, reps: '12', rest: '90s' },
]

const maintenanceStrength: Exercise[] = [
  { name: 'Back Squat', sets: 3, reps: '5', rest: '2 min', notes: 'RPE 6-7, maintain form' },
  { name: 'Hip Thrust', sets: 3, reps: '10', rest: '90s' },
  { name: 'Single-Leg RDL', sets: 3, reps: '8 each', rest: '90s' },
  { name: 'Copenhagen Plank', sets: 2, reps: '20s each', rest: '60s' },
  { name: 'Calf Raises', sets: 3, reps: '20', rest: '60s' },
]

// ─── Plan Generation ──────────────────────────────────────────────────────────
// Plan start: April 23, 2026 (Week 1, Day 1 = Thursday based on calendar)
// Week 1: Apr 23 – Apr 26 (Thu–Sun), then full weeks Mon–Sun after
// Actually the plan runs Week 1 starting Apr 23 (Thu). Let's use Mon Apr 27 as Week 1 Monday.
// PDF schedule: Training starts Apr 23 (Thu). We'll map Week 1 = Apr 23–27.

// For simplicity: Plan start date = April 23, 2026 (Week 1, Day 1)
// Each week has 7 days. Week n, Day d corresponds to date:
// date = Apr 23, 2026 + (week-1)*7 + (day-1) days

function addDays(base: Date, days: number): string {
  const d = new Date(base)
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

const PLAN_START = new Date('2026-04-23')

function makeDate(week: number, day: number): string {
  return addDays(PLAN_START, (week - 1) * 7 + (day - 1))
}

// ─── The 20-Week Plan ─────────────────────────────────────────────────────────
export const trainingPlan: PlanDay[] = [

  // ═══════════════════════════════════════════════
  // PHASE 1: ACCUMULATION (Weeks 1–6)
  // ═══════════════════════════════════════════════

  // WEEK 1 — Baseline + CMJ Test
  { week: 1, day: 1, date: makeDate(1, 1), dayType: 'strength', phase: 1, cmjTestDay: true,
    am: { type: 'strength', label: 'Full Body A + CMJ Baseline', exercises: [
      { name: 'CMJ Test', reps: '3 max jumps', notes: 'Record height in inches — baseline measurement' },
      ...fullBodyA
    ]},
    pm: { type: 'run', label: 'Easy Run 3 mi', runDetails: { type: 'Easy', targetDistance: '3 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 1, day: 2, date: makeDate(1, 2), dayType: 'easy', phase: 1,
    am: null,
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 1, day: 3, date: makeDate(1, 3), dayType: 'strength', phase: 1,
    am: { type: 'strength', label: 'Full Body B', exercises: [...strengthWarmup, ...fullBodyB] },
    pm: { type: 'run', label: 'Easy Run 3 mi', runDetails: { type: 'Easy', targetDistance: '3 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 1, day: 4, date: makeDate(1, 4), dayType: 'easy', phase: 1,
    am: null,
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 1, day: 5, date: makeDate(1, 5), dayType: 'hard', phase: 1,
    am: { type: 'strength', label: 'Full Body A', exercises: [...strengthWarmup, ...fullBodyA] },
    pm: { type: 'run', label: 'Tempo Run 4 mi', runDetails: { type: 'Tempo', targetDistance: '4 mi', targetPace: '8:30–8:45/mi', warmup: '1 mi easy', notes: '2 mi tempo, 1 mi cool down' } }
  },
  { week: 1, day: 6, date: makeDate(1, 6), dayType: 'recovery', phase: 1,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: Walk 20 min + Foam Roll' }
  },
  { week: 1, day: 7, date: makeDate(1, 7), dayType: 'long_run', phase: 1,
    am: { type: 'run', label: 'Long Run 10 mi', runDetails: { type: 'Long Run', targetDistance: '10 mi', targetPace: '9:45–10:15/mi', notes: 'Conversational pace throughout' } },
    pm: null
  },

  // WEEK 2
  { week: 2, day: 1, date: makeDate(2, 1), dayType: 'strength', phase: 1,
    am: { type: 'strength', label: 'Full Body A', exercises: [...strengthWarmup, ...fullBodyA] },
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 2, day: 2, date: makeDate(2, 2), dayType: 'easy', phase: 1,
    am: null,
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 2, day: 3, date: makeDate(2, 3), dayType: 'strength', phase: 1,
    am: { type: 'strength', label: 'Full Body B', exercises: [...strengthWarmup, ...fullBodyB] },
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 2, day: 4, date: makeDate(2, 4), dayType: 'easy', phase: 1,
    am: null,
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 2, day: 5, date: makeDate(2, 5), dayType: 'hard', phase: 1,
    am: { type: 'strength', label: 'Full Body A', exercises: [...strengthWarmup, ...fullBodyA] },
    pm: { type: 'run', label: 'Tempo Run 5 mi', runDetails: { type: 'Tempo', targetDistance: '5 mi', targetPace: '8:30–8:45/mi', warmup: '1 mi easy', notes: '3 mi tempo, 1 mi cool down' } }
  },
  { week: 2, day: 6, date: makeDate(2, 6), dayType: 'recovery', phase: 1,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: Walk + Stretch 30 min' }
  },
  { week: 2, day: 7, date: makeDate(2, 7), dayType: 'long_run', phase: 1,
    am: { type: 'run', label: 'Long Run 11 mi', runDetails: { type: 'Long Run', targetDistance: '11 mi', targetPace: '9:45–10:15/mi' } },
    pm: null
  },

  // WEEK 3
  { week: 3, day: 1, date: makeDate(3, 1), dayType: 'strength', phase: 1,
    am: { type: 'strength', label: 'Power Session', exercises: [...strengthWarmup, ...powerSession] },
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 3, day: 2, date: makeDate(3, 2), dayType: 'easy', phase: 1,
    am: null,
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 3, day: 3, date: makeDate(3, 3), dayType: 'strength', phase: 1,
    am: { type: 'strength', label: 'Full Body B', exercises: [...strengthWarmup, ...fullBodyB] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 3, day: 4, date: makeDate(3, 4), dayType: 'easy', phase: 1,
    am: null,
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 3, day: 5, date: makeDate(3, 5), dayType: 'hard', phase: 1,
    am: { type: 'strength', label: 'Full Body A', exercises: [...strengthWarmup, ...fullBodyA] },
    pm: { type: 'run', label: 'Interval Run 5×1 mi', runDetails: { type: 'Intervals', targetDistance: '7 mi total', targetPace: '8:00–8:15/mi (intervals)', warmup: '1 mi easy', notes: '5×1 mi at 8:00-8:15 pace, 400m jog recovery' } }
  },
  { week: 3, day: 6, date: makeDate(3, 6), dayType: 'recovery', phase: 1,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: Walk + Foam Roll 30 min' }
  },
  { week: 3, day: 7, date: makeDate(3, 7), dayType: 'long_run', phase: 1,
    am: { type: 'run', label: 'Long Run 12 mi', runDetails: { type: 'Long Run', targetDistance: '12 mi', targetPace: '9:45–10:15/mi' } },
    pm: null
  },

  // WEEK 4 — Deload
  { week: 4, day: 1, date: makeDate(4, 1), dayType: 'strength', phase: 1,
    am: { type: 'strength', label: 'Deload: Maintenance Strength', exercises: [...strengthWarmup, ...maintenanceStrength] },
    pm: { type: 'run', label: 'Easy Run 3 mi', runDetails: { type: 'Easy', targetDistance: '3 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 4, day: 2, date: makeDate(4, 2), dayType: 'easy', phase: 1,
    am: null,
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 4, day: 3, date: makeDate(4, 3), dayType: 'recovery', phase: 1,
    am: null,
    pm: { type: 'mobility', label: 'Mobility + Stretch 30 min' }
  },
  { week: 4, day: 4, date: makeDate(4, 4), dayType: 'easy', phase: 1,
    am: null,
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 4, day: 5, date: makeDate(4, 5), dayType: 'easy', phase: 1,
    am: { type: 'strength', label: 'Deload: Maintenance Strength', exercises: [...strengthWarmup, ...maintenanceStrength] },
    pm: { type: 'run', label: 'Easy Run 3 mi', runDetails: { type: 'Easy', targetDistance: '3 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 4, day: 6, date: makeDate(4, 6), dayType: 'recovery', phase: 1,
    am: null,
    pm: { type: 'mobility', label: 'Full Rest or 20 min walk' }
  },
  { week: 4, day: 7, date: makeDate(4, 7), dayType: 'long_run', phase: 1,
    am: { type: 'run', label: 'Long Run 9 mi (Deload)', runDetails: { type: 'Long Run', targetDistance: '9 mi', targetPace: '9:45–10:15/mi', notes: 'Deload week — keep it comfortable' } },
    pm: null
  },

  // WEEK 5
  { week: 5, day: 1, date: makeDate(5, 1), dayType: 'strength', phase: 1,
    am: { type: 'strength', label: 'Power Session', exercises: [...strengthWarmup, ...powerSession] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 5, day: 2, date: makeDate(5, 2), dayType: 'easy', phase: 1,
    am: null,
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 5, day: 3, date: makeDate(5, 3), dayType: 'strength', phase: 1,
    am: { type: 'strength', label: 'Full Body B', exercises: [...strengthWarmup, ...fullBodyB] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 5, day: 4, date: makeDate(5, 4), dayType: 'easy', phase: 1,
    am: null,
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 5, day: 5, date: makeDate(5, 5), dayType: 'hard', phase: 1,
    am: { type: 'strength', label: 'Full Body A', exercises: [...strengthWarmup, ...fullBodyA] },
    pm: { type: 'run', label: 'Tempo Run 6 mi', runDetails: { type: 'Tempo', targetDistance: '6 mi', targetPace: '8:30–8:45/mi', warmup: '1 mi easy', notes: '4 mi tempo, 1 mi cool down' } }
  },
  { week: 5, day: 6, date: makeDate(5, 6), dayType: 'recovery', phase: 1,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: Walk + Stretch 30 min' }
  },
  { week: 5, day: 7, date: makeDate(5, 7), dayType: 'long_run', phase: 1,
    am: { type: 'run', label: 'Long Run 13 mi', runDetails: { type: 'Long Run', targetDistance: '13 mi', targetPace: '9:45–10:15/mi' } },
    pm: null
  },

  // WEEK 6
  { week: 6, day: 1, date: makeDate(6, 1), dayType: 'strength', phase: 1,
    am: { type: 'strength', label: 'Power Session', exercises: [...strengthWarmup, ...powerSession] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 6, day: 2, date: makeDate(6, 2), dayType: 'easy', phase: 1,
    am: null,
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 6, day: 3, date: makeDate(6, 3), dayType: 'strength', phase: 1,
    am: { type: 'strength', label: 'Full Body B', exercises: [...strengthWarmup, ...fullBodyB] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 6, day: 4, date: makeDate(6, 4), dayType: 'easy', phase: 1,
    am: null,
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '10:00–10:30/mi' } }
  },
  { week: 6, day: 5, date: makeDate(6, 5), dayType: 'hard', phase: 1,
    am: { type: 'strength', label: 'Full Body A', exercises: [...strengthWarmup, ...fullBodyA] },
    pm: { type: 'run', label: 'Interval Run 6×1 mi', runDetails: { type: 'Intervals', targetDistance: '8 mi total', targetPace: '8:00–8:15/mi (intervals)', warmup: '1 mi easy', notes: '6×1 mi at 8:00-8:15, 400m jog recovery' } }
  },
  { week: 6, day: 6, date: makeDate(6, 6), dayType: 'recovery', phase: 1,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: Walk + Foam Roll' }
  },
  { week: 6, day: 7, date: makeDate(6, 7), dayType: 'long_run', phase: 1,
    am: { type: 'run', label: 'Long Run 14 mi', runDetails: { type: 'Long Run', targetDistance: '14 mi', targetPace: '9:45–10:15/mi' } },
    pm: null
  },

  // ═══════════════════════════════════════════════
  // PHASE 2: INTENSIFICATION (Weeks 7–13)
  // ═══════════════════════════════════════════════

  // WEEK 7
  { week: 7, day: 1, date: makeDate(7, 1), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Power Session', exercises: [...strengthWarmup, ...powerSession] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 7, day: 2, date: makeDate(7, 2), dayType: 'easy', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 7, day: 3, date: makeDate(7, 3), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Full Body B', exercises: [...strengthWarmup, ...fullBodyB] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 7, day: 4, date: makeDate(7, 4), dayType: 'hard', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Marathon Pace Run 6 mi', runDetails: { type: 'Marathon Pace', targetDistance: '6 mi', targetPace: '9:09/mi', warmup: '1 mi easy', notes: '4 mi at goal marathon pace (9:09), 1 mi cool' } }
  },
  { week: 7, day: 5, date: makeDate(7, 5), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Full Body A', exercises: [...strengthWarmup, ...fullBodyA] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 7, day: 6, date: makeDate(7, 6), dayType: 'recovery', phase: 2,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: 20–30 min walk + stretch' }
  },
  { week: 7, day: 7, date: makeDate(7, 7), dayType: 'long_run', phase: 2,
    am: { type: 'run', label: 'Long Run 15 mi', runDetails: { type: 'Long Run', targetDistance: '15 mi', targetPace: '9:45–10:15/mi' } },
    pm: null
  },

  // WEEK 8 — CMJ Test
  { week: 8, day: 1, date: makeDate(8, 1), dayType: 'strength', phase: 2, cmjTestDay: true,
    am: { type: 'strength', label: 'CMJ Test + Power Session', exercises: [
      { name: 'CMJ Test', reps: '3 max jumps', notes: 'Record height — compare to Week 1 baseline' },
      ...powerSession
    ]},
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 8, day: 2, date: makeDate(8, 2), dayType: 'easy', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 8, day: 3, date: makeDate(8, 3), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Full Body B', exercises: [...strengthWarmup, ...fullBodyB] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 8, day: 4, date: makeDate(8, 4), dayType: 'hard', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Tempo Run 7 mi', runDetails: { type: 'Tempo', targetDistance: '7 mi', targetPace: '8:20–8:35/mi', warmup: '1 mi easy', notes: '5 mi tempo, 1 mi cool down' } }
  },
  { week: 8, day: 5, date: makeDate(8, 5), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Full Body A', exercises: [...strengthWarmup, ...fullBodyA] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 8, day: 6, date: makeDate(8, 6), dayType: 'recovery', phase: 2,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: Walk + Foam Roll' }
  },
  { week: 8, day: 7, date: makeDate(8, 7), dayType: 'long_run', phase: 2,
    am: { type: 'run', label: 'Long Run 16 mi', runDetails: { type: 'Long Run', targetDistance: '16 mi', targetPace: '9:45–10:15/mi' } },
    pm: null
  },

  // WEEK 9 — Deload
  { week: 9, day: 1, date: makeDate(9, 1), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Deload: Maintenance Strength', exercises: [...strengthWarmup, ...maintenanceStrength] },
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 9, day: 2, date: makeDate(9, 2), dayType: 'easy', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 9, day: 3, date: makeDate(9, 3), dayType: 'recovery', phase: 2,
    am: null,
    pm: { type: 'mobility', label: 'Mobility + Stretch 30 min' }
  },
  { week: 9, day: 4, date: makeDate(9, 4), dayType: 'easy', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 9, day: 5, date: makeDate(9, 5), dayType: 'easy', phase: 2,
    am: { type: 'strength', label: 'Deload: Maintenance Strength', exercises: [...strengthWarmup, ...maintenanceStrength] },
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 9, day: 6, date: makeDate(9, 6), dayType: 'recovery', phase: 2,
    am: null,
    pm: { type: 'mobility', label: 'Full Rest or short walk' }
  },
  { week: 9, day: 7, date: makeDate(9, 7), dayType: 'long_run', phase: 2,
    am: { type: 'run', label: 'Long Run 11 mi (Deload)', runDetails: { type: 'Long Run', targetDistance: '11 mi', targetPace: '9:45–10:15/mi', notes: 'Deload — easy effort' } },
    pm: null
  },

  // WEEK 10
  { week: 10, day: 1, date: makeDate(10, 1), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Power Session', exercises: [...strengthWarmup, ...powerSession] },
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 10, day: 2, date: makeDate(10, 2), dayType: 'easy', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Easy Run 7 mi', runDetails: { type: 'Easy', targetDistance: '7 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 10, day: 3, date: makeDate(10, 3), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Full Body B', exercises: [...strengthWarmup, ...fullBodyB] },
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 10, day: 4, date: makeDate(10, 4), dayType: 'hard', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Marathon Pace Run 8 mi', runDetails: { type: 'Marathon Pace', targetDistance: '8 mi', targetPace: '9:09/mi', warmup: '1 mi easy', notes: '6 mi at marathon pace, 1 mi cool' } }
  },
  { week: 10, day: 5, date: makeDate(10, 5), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Full Body A', exercises: [...strengthWarmup, ...fullBodyA] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 10, day: 6, date: makeDate(10, 6), dayType: 'recovery', phase: 2,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: Walk + Stretch' }
  },
  { week: 10, day: 7, date: makeDate(10, 7), dayType: 'long_run', phase: 2,
    am: { type: 'run', label: 'Long Run 17 mi', runDetails: { type: 'Long Run', targetDistance: '17 mi', targetPace: '9:45–10:15/mi' } },
    pm: null
  },

  // WEEK 11
  { week: 11, day: 1, date: makeDate(11, 1), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Power Session', exercises: [...strengthWarmup, ...powerSession] },
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 11, day: 2, date: makeDate(11, 2), dayType: 'easy', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Easy Run 7 mi', runDetails: { type: 'Easy', targetDistance: '7 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 11, day: 3, date: makeDate(11, 3), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Full Body B', exercises: [...strengthWarmup, ...fullBodyB] },
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 11, day: 4, date: makeDate(11, 4), dayType: 'hard', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Interval Run 8×800m', runDetails: { type: 'Intervals', targetDistance: '7 mi total', targetPace: '7:45–8:00/mi (intervals)', warmup: '1.5 mi easy', notes: '8×800m at 7:45-8:00 pace, 400m jog recovery' } }
  },
  { week: 11, day: 5, date: makeDate(11, 5), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Full Body A', exercises: [...strengthWarmup, ...fullBodyA] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 11, day: 6, date: makeDate(11, 6), dayType: 'recovery', phase: 2,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: Walk + Foam Roll' }
  },
  { week: 11, day: 7, date: makeDate(11, 7), dayType: 'long_run', phase: 2,
    am: { type: 'run', label: 'Long Run 18 mi', runDetails: { type: 'Long Run', targetDistance: '18 mi', targetPace: '9:45–10:15/mi', notes: 'Last 3 mi at marathon pace (9:09)' } },
    pm: null
  },

  // WEEK 12
  { week: 12, day: 1, date: makeDate(12, 1), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Power Session', exercises: [...strengthWarmup, ...powerSession] },
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 12, day: 2, date: makeDate(12, 2), dayType: 'easy', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Easy Run 7 mi', runDetails: { type: 'Easy', targetDistance: '7 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 12, day: 3, date: makeDate(12, 3), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Full Body B', exercises: [...strengthWarmup, ...fullBodyB] },
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 12, day: 4, date: makeDate(12, 4), dayType: 'hard', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Tempo Run 8 mi', runDetails: { type: 'Tempo', targetDistance: '8 mi', targetPace: '8:20–8:35/mi', warmup: '1 mi easy', notes: '6 mi tempo, 1 mi cool' } }
  },
  { week: 12, day: 5, date: makeDate(12, 5), dayType: 'strength', phase: 2,
    am: { type: 'strength', label: 'Full Body A', exercises: [...strengthWarmup, ...fullBodyA] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 12, day: 6, date: makeDate(12, 6), dayType: 'recovery', phase: 2,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: Walk + Stretch' }
  },
  { week: 12, day: 7, date: makeDate(12, 7), dayType: 'long_run', phase: 2,
    am: { type: 'run', label: 'Long Run 20 mi', runDetails: { type: 'Long Run', targetDistance: '20 mi', targetPace: '9:45–10:15/mi', notes: 'Peak long run — conserve energy, nutrition practice' } },
    pm: null
  },

  // WEEK 13 — CMJ Test + Deload
  { week: 13, day: 1, date: makeDate(13, 1), dayType: 'strength', phase: 2, cmjTestDay: true,
    am: { type: 'strength', label: 'CMJ Test + Maintenance', exercises: [
      { name: 'CMJ Test', reps: '3 max jumps', notes: 'Record height — track power development' },
      ...maintenanceStrength
    ]},
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 13, day: 2, date: makeDate(13, 2), dayType: 'easy', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 13, day: 3, date: makeDate(13, 3), dayType: 'recovery', phase: 2,
    am: null,
    pm: { type: 'mobility', label: 'Mobility + Stretch' }
  },
  { week: 13, day: 4, date: makeDate(13, 4), dayType: 'easy', phase: 2,
    am: null,
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 13, day: 5, date: makeDate(13, 5), dayType: 'easy', phase: 2,
    am: { type: 'strength', label: 'Maintenance Strength', exercises: [...strengthWarmup, ...maintenanceStrength] },
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:45–10:15/mi' } }
  },
  { week: 13, day: 6, date: makeDate(13, 6), dayType: 'recovery', phase: 2,
    am: null,
    pm: { type: 'mobility', label: 'Full Rest or 20 min walk' }
  },
  { week: 13, day: 7, date: makeDate(13, 7), dayType: 'long_run', phase: 2,
    am: { type: 'run', label: 'Long Run 13 mi (Deload)', runDetails: { type: 'Long Run', targetDistance: '13 mi', targetPace: '9:45–10:15/mi', notes: 'Deload week — half of peak volume' } },
    pm: null
  },

  // ═══════════════════════════════════════════════
  // PHASE 3: REALIZATION (Weeks 14–17)
  // ═══════════════════════════════════════════════

  // WEEK 14
  { week: 14, day: 1, date: makeDate(14, 1), dayType: 'strength', phase: 3,
    am: { type: 'strength', label: 'Power Session', exercises: [...strengthWarmup, ...powerSession] },
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 14, day: 2, date: makeDate(14, 2), dayType: 'easy', phase: 3,
    am: null,
    pm: { type: 'run', label: 'Easy Run 7 mi', runDetails: { type: 'Easy', targetDistance: '7 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 14, day: 3, date: makeDate(14, 3), dayType: 'strength', phase: 3,
    am: { type: 'strength', label: 'Full Body B', exercises: [...strengthWarmup, ...fullBodyB] },
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 14, day: 4, date: makeDate(14, 4), dayType: 'hard', phase: 3,
    am: null,
    pm: { type: 'run', label: 'Marathon Pace Run 10 mi', runDetails: { type: 'Marathon Pace', targetDistance: '10 mi', targetPace: '9:09/mi', warmup: '1 mi easy', notes: '8 mi at goal marathon pace, 1 mi cool' } }
  },
  { week: 14, day: 5, date: makeDate(14, 5), dayType: 'strength', phase: 3,
    am: { type: 'strength', label: 'Full Body A', exercises: [...strengthWarmup, ...fullBodyA] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 14, day: 6, date: makeDate(14, 6), dayType: 'recovery', phase: 3,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: Walk + Stretch' }
  },
  { week: 14, day: 7, date: makeDate(14, 7), dayType: 'long_run', phase: 3,
    am: { type: 'run', label: 'Long Run 18 mi', runDetails: { type: 'Long Run', targetDistance: '18 mi', targetPace: '9:30–10:00/mi', notes: 'Last 5 mi at marathon pace' } },
    pm: null
  },

  // WEEK 15
  { week: 15, day: 1, date: makeDate(15, 1), dayType: 'strength', phase: 3,
    am: { type: 'strength', label: 'Power Session', exercises: [...strengthWarmup, ...powerSession] },
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 15, day: 2, date: makeDate(15, 2), dayType: 'easy', phase: 3,
    am: null,
    pm: { type: 'run', label: 'Easy Run 7 mi', runDetails: { type: 'Easy', targetDistance: '7 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 15, day: 3, date: makeDate(15, 3), dayType: 'strength', phase: 3,
    am: { type: 'strength', label: 'Full Body B', exercises: [...strengthWarmup, ...fullBodyB] },
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 15, day: 4, date: makeDate(15, 4), dayType: 'hard', phase: 3,
    am: null,
    pm: { type: 'run', label: 'Tempo Run 10 mi', runDetails: { type: 'Tempo', targetDistance: '10 mi', targetPace: '8:20–8:35/mi', warmup: '1 mi easy', notes: '8 mi tempo, 1 mi cool' } }
  },
  { week: 15, day: 5, date: makeDate(15, 5), dayType: 'strength', phase: 3,
    am: { type: 'strength', label: 'Full Body A', exercises: [...strengthWarmup, ...fullBodyA] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 15, day: 6, date: makeDate(15, 6), dayType: 'recovery', phase: 3,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: Walk + Foam Roll' }
  },
  { week: 15, day: 7, date: makeDate(15, 7), dayType: 'long_run', phase: 3,
    am: { type: 'run', label: 'Long Run 20 mi', runDetails: { type: 'Long Run', targetDistance: '20 mi', targetPace: '9:30–10:00/mi', notes: 'Final 20-miler — last big effort' } },
    pm: null
  },

  // WEEK 16
  { week: 16, day: 1, date: makeDate(16, 1), dayType: 'strength', phase: 3,
    am: { type: 'strength', label: 'Maintenance Strength', exercises: [...strengthWarmup, ...maintenanceStrength] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 16, day: 2, date: makeDate(16, 2), dayType: 'easy', phase: 3,
    am: null,
    pm: { type: 'run', label: 'Easy Run 6 mi', runDetails: { type: 'Easy', targetDistance: '6 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 16, day: 3, date: makeDate(16, 3), dayType: 'strength', phase: 3,
    am: { type: 'strength', label: 'Full Body B (moderate)', exercises: [...strengthWarmup, ...fullBodyB] },
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 16, day: 4, date: makeDate(16, 4), dayType: 'hard', phase: 3,
    am: null,
    pm: { type: 'run', label: 'Marathon Pace Run 8 mi', runDetails: { type: 'Marathon Pace', targetDistance: '8 mi', targetPace: '9:09/mi', warmup: '1 mi easy', notes: '6 mi at marathon pace, 1 mi cool' } }
  },
  { week: 16, day: 5, date: makeDate(16, 5), dayType: 'easy', phase: 3,
    am: null,
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 16, day: 6, date: makeDate(16, 6), dayType: 'recovery', phase: 3,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: Walk + Stretch' }
  },
  { week: 16, day: 7, date: makeDate(16, 7), dayType: 'long_run', phase: 3,
    am: { type: 'run', label: 'Long Run 16 mi', runDetails: { type: 'Long Run', targetDistance: '16 mi', targetPace: '9:30–10:00/mi' } },
    pm: null
  },

  // WEEK 17 — CMJ Test
  { week: 17, day: 1, date: makeDate(17, 1), dayType: 'strength', phase: 3, cmjTestDay: true,
    am: { type: 'strength', label: 'Final CMJ Test + Maintenance', exercises: [
      { name: 'CMJ Test', reps: '3 max jumps', notes: 'Final power check — compare all previous tests' },
      ...maintenanceStrength
    ]},
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 17, day: 2, date: makeDate(17, 2), dayType: 'easy', phase: 3,
    am: null,
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 17, day: 3, date: makeDate(17, 3), dayType: 'strength', phase: 3,
    am: { type: 'strength', label: 'Maintenance Strength', exercises: [...strengthWarmup, ...maintenanceStrength] },
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 17, day: 4, date: makeDate(17, 4), dayType: 'hard', phase: 3,
    am: null,
    pm: { type: 'run', label: 'Marathon Pace Run 6 mi', runDetails: { type: 'Marathon Pace', targetDistance: '6 mi', targetPace: '9:09/mi', warmup: '1 mi easy', notes: '4 mi at marathon pace, feel smooth and controlled' } }
  },
  { week: 17, day: 5, date: makeDate(17, 5), dayType: 'easy', phase: 3,
    am: null,
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:30–10:00/mi' } }
  },
  { week: 17, day: 6, date: makeDate(17, 6), dayType: 'recovery', phase: 3,
    am: null,
    pm: { type: 'mobility', label: 'Recovery: Walk + Stretch' }
  },
  { week: 17, day: 7, date: makeDate(17, 7), dayType: 'long_run', phase: 3,
    am: { type: 'run', label: 'Long Run 14 mi', runDetails: { type: 'Long Run', targetDistance: '14 mi', targetPace: '9:30–10:00/mi' } },
    pm: null
  },

  // ═══════════════════════════════════════════════
  // PHASE 4: TAPER + RACE (Weeks 18–21)
  // ═══════════════════════════════════════════════

  // WEEK 18 — Taper Week 1
  { week: 18, day: 1, date: makeDate(18, 1), dayType: 'strength', phase: 4,
    am: { type: 'strength', label: 'Taper: Light Strength', exercises: [...strengthWarmup, ...maintenanceStrength] },
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:09–9:30/mi' } }
  },
  { week: 18, day: 2, date: makeDate(18, 2), dayType: 'easy', phase: 4,
    am: null,
    pm: { type: 'run', label: 'Easy Run 5 mi', runDetails: { type: 'Easy', targetDistance: '5 mi', targetPace: '9:09–9:30/mi' } }
  },
  { week: 18, day: 3, date: makeDate(18, 3), dayType: 'easy', phase: 4,
    am: null,
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:09–9:30/mi' } }
  },
  { week: 18, day: 4, date: makeDate(18, 4), dayType: 'hard', phase: 4,
    am: null,
    pm: { type: 'run', label: 'Marathon Pace Run 5 mi', runDetails: { type: 'Marathon Pace', targetDistance: '5 mi', targetPace: '9:09/mi', warmup: '1 mi easy', notes: '3 mi at marathon pace — feel the pace' } }
  },
  { week: 18, day: 5, date: makeDate(18, 5), dayType: 'easy', phase: 4,
    am: null,
    pm: { type: 'run', label: 'Easy Run 3 mi', runDetails: { type: 'Easy', targetDistance: '3 mi', targetPace: '9:09–9:30/mi' } }
  },
  { week: 18, day: 6, date: makeDate(18, 6), dayType: 'recovery', phase: 4,
    am: null,
    pm: { type: 'mobility', label: 'Rest + Light Stretch' }
  },
  { week: 18, day: 7, date: makeDate(18, 7), dayType: 'long_run', phase: 4,
    am: { type: 'run', label: 'Long Run 12 mi (Taper)', runDetails: { type: 'Long Run', targetDistance: '12 mi', targetPace: '9:30–10:00/mi', notes: 'Taper — keep it comfortable' } },
    pm: null
  },

  // WEEK 19 — Taper Week 2
  { week: 19, day: 1, date: makeDate(19, 1), dayType: 'easy', phase: 4,
    am: null,
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:09–9:30/mi' } }
  },
  { week: 19, day: 2, date: makeDate(19, 2), dayType: 'easy', phase: 4,
    am: null,
    pm: { type: 'run', label: 'Easy Run 4 mi', runDetails: { type: 'Easy', targetDistance: '4 mi', targetPace: '9:09–9:30/mi' } }
  },
  { week: 19, day: 3, date: makeDate(19, 3), dayType: 'easy', phase: 4,
    am: null,
    pm: { type: 'run', label: 'Easy Run 3 mi', runDetails: { type: 'Easy', targetDistance: '3 mi', targetPace: '9:09–9:30/mi' } }
  },
  { week: 19, day: 4, date: makeDate(19, 4), dayType: 'hard', phase: 4,
    am: null,
    pm: { type: 'run', label: 'Marathon Pace Run 4 mi', runDetails: { type: 'Marathon Pace', targetDistance: '4 mi', targetPace: '9:09/mi', warmup: '1 mi easy', notes: '2 mi at marathon pace — stay sharp' } }
  },
  { week: 19, day: 5, date: makeDate(19, 5), dayType: 'easy', phase: 4,
    am: null,
    pm: { type: 'run', label: 'Easy Run 3 mi', runDetails: { type: 'Easy', targetDistance: '3 mi', targetPace: '9:09–9:30/mi' } }
  },
  { week: 19, day: 6, date: makeDate(19, 6), dayType: 'recovery', phase: 4,
    am: null,
    pm: { type: 'mobility', label: 'Rest + Light Stretch' }
  },
  { week: 19, day: 7, date: makeDate(19, 7), dayType: 'long_run', phase: 4,
    am: { type: 'run', label: 'Long Run 8 mi (Taper)', runDetails: { type: 'Long Run', targetDistance: '8 mi', targetPace: '9:30–10:00/mi', notes: 'Final long run — legs should feel good' } },
    pm: null
  },

  // WEEK 20 — Race Week
  { week: 20, day: 1, date: makeDate(20, 1), dayType: 'easy', phase: 4,
    am: null,
    pm: { type: 'run', label: 'Easy Run 3 mi', runDetails: { type: 'Easy', targetDistance: '3 mi', targetPace: '9:09–9:30/mi' } }
  },
  { week: 20, day: 2, date: makeDate(20, 2), dayType: 'easy', phase: 4,
    am: null,
    pm: { type: 'run', label: 'Easy Run 3 mi', runDetails: { type: 'Easy', targetDistance: '3 mi', targetPace: '9:09–9:30/mi' } }
  },
  { week: 20, day: 3, date: makeDate(20, 3), dayType: 'easy', phase: 4,
    am: null,
    pm: { type: 'run', label: 'Easy Run 2 mi + Strides', runDetails: { type: 'Easy', targetDistance: '2 mi + 4 strides', targetPace: '9:09–9:30/mi', notes: '4×20s strides at marathon pace after easy miles' } }
  },
  { week: 20, day: 4, date: makeDate(20, 4), dayType: 'recovery', phase: 4,
    am: null,
    pm: { type: 'mobility', label: 'Rest + Shake-out walk 10 min' }
  },
  { week: 20, day: 5, date: makeDate(20, 5), dayType: 'recovery', phase: 4,
    am: null,
    pm: { type: 'mobility', label: 'Race Eve: Rest. Lay out gear. Early bedtime.' }
  },
  { week: 20, day: 6, date: makeDate(20, 6), dayType: 'recovery', phase: 4,
    am: null,
    pm: { type: 'mobility', label: 'Rest completely — no running' }
  },
  // Race Day: Sep 12, 2026 (Saturday)
  { week: 20, day: 7, date: '2026-09-12', dayType: 'race', phase: 4,
    am: { type: 'run', label: 'RACE DAY — FallApple Marathon', runDetails: {
      type: 'Race',
      targetDistance: '26.2 mi',
      targetPace: '9:09/mi',
      notes: 'Goal: Sub-4:00. Start conservative (9:15–9:20 first 6 mi). Negative split second half. Fuel every 45 min.'
    }},
    pm: null
  },
]

export const PLAN_START_DATE = '2026-04-23'
export const RACE_DATE = '2026-09-12'

export const NUTRITION_TARGETS: Record<DayType, { min: number; max: number; proteinMin: number; proteinMax: number }> = {
  long_run:  { min: 2900, max: 3100, proteinMin: 220, proteinMax: 230 },
  hard:      { min: 2700, max: 2900, proteinMin: 220, proteinMax: 230 },
  strength:  { min: 2500, max: 2700, proteinMin: 220, proteinMax: 230 },
  easy:      { min: 2200, max: 2400, proteinMin: 220, proteinMax: 230 },
  recovery:  { min: 2200, max: 2400, proteinMin: 220, proteinMax: 230 },
  race:      { min: 2900, max: 3100, proteinMin: 220, proteinMax: 230 },
  rest:      { min: 2000, max: 2200, proteinMin: 220, proteinMax: 230 },
}

export const PHASE_NAMES: Record<Phase, string> = {
  1: 'P1 Accumulation',
  2: 'P2 Intensification',
  3: 'P3 Realization',
  4: 'P4 Taper',
}

export const PHASE_COLORS: Record<Phase, string> = {
  1: '#00d4ff',
  2: '#a78bfa',
  3: '#f59e0b',
  4: '#00ff88',
}

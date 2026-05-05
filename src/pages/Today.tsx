import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getCurrentPlanDay,
  getDayTypeLabel,
  getDayTypeBadgeColor,
  getNutritionTargets,
  daysUntilRace,
  formatDate,
  getTodayDate,
  isPlanStarted,
} from '../lib/planUtils'
import { getWorkoutLogByDate, getNutritionLogByDate } from '../db'
import { PHASE_NAMES, type PlanDay } from '../data/trainingPlan'

export function Today() {
  const navigate = useNavigate()
  const [planDay, setPlanDay] = useState<PlanDay | undefined>()
  const [hasWorkout, setHasWorkout] = useState(false)
  const [hasNutrition, setHasNutrition] = useState(false)
  const today = getTodayDate()

  useEffect(() => {
    const day = getCurrentPlanDay()
    setPlanDay(day)

    getWorkoutLogByDate(today).then(log => setHasWorkout(!!log))
    getNutritionLogByDate(today).then(log => setHasNutrition(!!log))
  }, [today])

  const raceCountdown = daysUntilRace()
  const planStarted = isPlanStarted()

  return (
    <div className="px-4 pt-6 pb-4 max-w-lg mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/50 text-sm">{formatDate(today)}</p>
            <h1 className="text-2xl font-bold text-white mt-0.5">Today</h1>
          </div>
          <div className="text-right">
            <p className="text-white/40 text-xs">Race Day</p>
            <p className="text-blue-400 font-bold text-lg">{raceCountdown > 0 ? `${raceCountdown}d` : '🏃'}</p>
          </div>
        </div>
      </div>

      {!planStarted && (
        <div className="rounded-2xl bg-white/5 border border-white/10 p-5 mb-4 text-center">
          <p className="text-white/60 text-sm">Training starts April 23, 2026</p>
          <p className="text-white font-semibold mt-1">Get ready — {raceCountdown} days to race day</p>
        </div>
      )}

      {planStarted && !planDay && (
        <div className="rounded-2xl bg-white/5 border border-white/10 p-5 mb-4 text-center">
          <p className="text-white/60 text-sm">You've completed your 20-week plan!</p>
          <p className="text-4xl mt-2">🏅</p>
        </div>
      )}

      {planDay && (
        <>
          {/* Phase + Day Type */}
          <div className="flex gap-2 mb-4">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/70">
              Week {planDay.week} · {PHASE_NAMES[planDay.phase]}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${getDayTypeBadgeColor(planDay.dayType)}`}>
              {getDayTypeLabel(planDay.dayType)}
            </span>
            {planDay.cmjTestDay && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-yellow-500 text-black">
                CMJ TEST
              </span>
            )}
          </div>

          {/* AM Session */}
          {planDay.am && (
            <SessionCard
              time="AM"
              session={planDay.am}
            />
          )}

          {/* PM Session */}
          {planDay.pm && (
            <SessionCard
              time="PM"
              session={planDay.pm}
            />
          )}

          {/* Nutrition Targets */}
          <NutritionCard dayType={planDay.dayType} />

          {/* Action Buttons */}
          <div className="flex flex-col gap-3 mt-5">
            <button
              onClick={() => navigate('/log-workout')}
              className={`w-full py-4 rounded-2xl font-semibold text-base transition-all ${
                hasWorkout
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : 'bg-blue-600 text-white active:scale-95'
              }`}
            >
              {hasWorkout ? '✓ Workout Logged' : 'Log Workout'}
            </button>
            <button
              onClick={() => navigate('/log-nutrition')}
              className={`w-full py-4 rounded-2xl font-semibold text-base transition-all ${
                hasNutrition
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : 'bg-white/10 text-white border border-white/20 active:scale-95'
              }`}
            >
              {hasNutrition ? '✓ Nutrition Logged' : 'Log Nutrition'}
            </button>
            {planDay.day === 7 && (
              <button
                onClick={() => navigate('/weekly-checkin')}
                className="w-full py-4 rounded-2xl font-semibold text-base bg-purple-600/80 text-white active:scale-95"
              >
                Sunday Check-In
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function SessionCard({ time, session }: { time: string; session: { type: string; label: string; exercises?: Array<{name: string; sets?: number; reps?: string; notes?: string}>; runDetails?: { type: string; targetDistance?: string; targetPace?: string; warmup?: string; notes?: string } } }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 mb-3 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 p-4 text-left"
      >
        <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
          time === 'AM' ? 'bg-blue-500/20 text-blue-400' : 'bg-orange-500/20 text-orange-400'
        }`}>
          {time}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm truncate">{session.label}</p>
          {session.runDetails && (
            <p className="text-white/50 text-xs mt-0.5">
              {session.runDetails.targetDistance} · {session.runDetails.targetPace}
            </p>
          )}
        </div>
        <span className="text-white/30 text-sm">{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-white/5">
          {session.runDetails && (
            <div className="mt-3 space-y-1.5">
              {session.runDetails.warmup && (
                <p className="text-white/60 text-sm">Warm-up: {session.runDetails.warmup}</p>
              )}
              <p className="text-white/80 text-sm font-medium">{session.runDetails.type}: {session.runDetails.targetPace}</p>
              {session.runDetails.notes && (
                <p className="text-white/50 text-xs">{session.runDetails.notes}</p>
              )}
            </div>
          )}
          {session.exercises && session.exercises.length > 0 && (
            <div className="mt-3 space-y-2">
              {session.exercises.map((ex, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-white/30 text-xs w-4 mt-0.5">{i + 1}.</span>
                  <div>
                    <p className="text-white/90 text-sm font-medium">{ex.name}</p>
                    {(ex.sets || ex.reps) && (
                      <p className="text-white/50 text-xs">
                        {ex.sets && `${ex.sets} sets`}{ex.sets && ex.reps && ' × '}{ex.reps}
                        {ex.notes && ` · ${ex.notes}`}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function NutritionCard({ dayType }: { dayType: Parameters<typeof getNutritionTargets>[0] }) {
  const targets = getNutritionTargets(dayType)
  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
      <p className="text-white/50 text-xs font-semibold uppercase tracking-wide mb-3">Nutrition Target</p>
      <div className="flex justify-between items-center">
        <div className="text-center">
          <p className="text-white font-bold text-lg">{targets.min}–{targets.max}</p>
          <p className="text-white/40 text-xs">Calories</p>
        </div>
        <div className="w-px h-8 bg-white/10" />
        <div className="text-center">
          <p className="text-white font-bold text-lg">{targets.protein}g</p>
          <p className="text-white/40 text-xs">Protein</p>
        </div>
        <div className="w-px h-8 bg-white/10" />
        <div className="text-center">
          <p className="text-white/60 text-sm">Carbs &amp; fat</p>
          <p className="text-white/40 text-xs">fill remainder</p>
        </div>
      </div>
    </div>
  )
}

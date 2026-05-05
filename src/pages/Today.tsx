import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getCurrentPlanDay,
  getDayTypeLabel,
  getNutritionTargets,
  daysUntilRace,
  formatDate,
  getTodayDate,
  isPlanStarted,
} from '../lib/planUtils'
import {
  getWorkoutLogByDateAndSession,
  getNutritionLogByDate,
} from '../db'
import { PHASE_NAMES, type PlanDay } from '../data/trainingPlan'
import { WorkoutLogForm } from '../components/WorkoutLogForm'

const DAY_TYPE_COLORS: Record<string, string> = {
  long_run: 'var(--color-warn)',
  hard:     'var(--color-danger)',
  strength: 'var(--color-cyan)',
  easy:     'var(--color-mint)',
  recovery: 'var(--color-text-lo)',
  race:     '#f59e0b',
  rest:     'var(--color-text-lo)',
}

export function Today() {
  const navigate = useNavigate()
  const [planDay, setPlanDay] = useState<PlanDay | undefined>()
  const [amLogged, setAmLogged] = useState(false)
  const [pmLogged, setPmLogged] = useState(false)
  const [hasNutrition, setHasNutrition] = useState(false)
  const [modalSession, setModalSession] = useState<'am' | 'pm' | null>(null)
  const today = getTodayDate()

  const refreshLogs = useCallback(async () => {
    const [am, pm, nutr] = await Promise.all([
      getWorkoutLogByDateAndSession(today, 'am'),
      getWorkoutLogByDateAndSession(today, 'pm'),
      getNutritionLogByDate(today),
    ])
    setAmLogged(!!am)
    setPmLogged(!!pm)
    setHasNutrition(!!nutr)
  }, [today])

  useEffect(() => {
    setPlanDay(getCurrentPlanDay())
    refreshLogs()
  }, [refreshLogs])

  const raceCountdown = daysUntilRace()
  const planStarted = isPlanStarted()

  return (
    <>
      <div className="px-4 pt-6 pb-4 max-w-lg mx-auto">

        {/* ── Header ── */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="label-tel mb-1">{formatDate(today)}</p>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text-hi)' }}>TODAY</h1>
          </div>
          <div className="text-right hud-card px-4 py-2">
            <p className="label-tel mb-0.5">Race Day</p>
            <p className="stat text-xl font-bold" style={{ color: 'var(--color-cyan)' }}>
              {raceCountdown > 0 ? `${raceCountdown}D` : '🏃'}
            </p>
          </div>
        </div>

        {!planStarted && (
          <div className="hud-card p-5 mb-4 text-center">
            <p className="label-tel mb-2">Pre-Season</p>
            <p className="text-sm" style={{ color: 'var(--color-text-mid)' }}>Training starts April 23, 2026</p>
            <p className="font-semibold mt-1" style={{ color: 'var(--color-text-hi)' }}>
              Get ready — {raceCountdown} days to race day
            </p>
          </div>
        )}

        {planStarted && !planDay && (
          <div className="hud-card p-5 mb-4 text-center">
            <p className="text-sm" style={{ color: 'var(--color-text-mid)' }}>20-week plan complete</p>
            <p className="text-4xl mt-2">🏅</p>
          </div>
        )}

        {planDay && (
          <>
            {/* ── Phase + Day type badges ── */}
            <div className="flex flex-wrap gap-2 mb-5">
              <span className="label-tel px-3 py-1 rounded-md"
                    style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-mid)' }}>
                WK {planDay.week} · {PHASE_NAMES[planDay.phase]}
              </span>
              <span className="label-tel px-3 py-1 rounded-md font-bold"
                    style={{
                      background: `${DAY_TYPE_COLORS[planDay.dayType]}20`,
                      color: DAY_TYPE_COLORS[planDay.dayType],
                      border: `1px solid ${DAY_TYPE_COLORS[planDay.dayType]}40`,
                    }}>
                {getDayTypeLabel(planDay.dayType).toUpperCase()}
              </span>
              {planDay.cmjTestDay && (
                <span className="label-tel px-3 py-1 rounded-md font-bold glow-mint"
                      style={{ background: 'rgba(0,255,136,0.15)', color: 'var(--color-mint)', border: '1px solid rgba(0,255,136,0.4)' }}>
                  ⚡ CMJ TEST
                </span>
              )}
            </div>

            {/* ── Sessions ── */}
            {planDay.am && (
              <SessionCard time="AM" session={planDay.am} isLogged={amLogged} onLogSession={() => setModalSession('am')} />
            )}
            {planDay.pm && (
              <SessionCard time="PM" session={planDay.pm} isLogged={pmLogged} onLogSession={() => setModalSession('pm')} />
            )}

            {/* ── Nutrition targets ── */}
            <NutritionCard dayType={planDay.dayType} />

            {/* ── Bottom actions ── */}
            <div className="flex flex-col gap-3 mt-5">
              <button
                onClick={() => navigate('/log-nutrition')}
                className="w-full py-4 rounded-xl font-semibold text-sm tracking-wide transition-all active:scale-95"
                style={hasNutrition
                  ? { background: 'rgba(0,255,136,0.1)', color: 'var(--color-mint)', border: '1px solid rgba(0,255,136,0.3)' }
                  : { background: 'var(--color-surface-2)', color: 'var(--color-text-mid)', border: '1px solid var(--color-border-hi)' }
                }
              >
                {hasNutrition ? '✓ NUTRITION LOGGED' : 'LOG NUTRITION'}
              </button>
              {planDay.day === 7 && (
                <button
                  onClick={() => navigate('/weekly-checkin')}
                  className="w-full py-4 rounded-xl font-semibold text-sm tracking-wide active:scale-95"
                  style={{ background: 'rgba(99,102,241,0.25)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.4)' }}
                >
                  SUNDAY CHECK-IN
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* ── Bottom-sheet modal ── */}
      {modalSession && planDay && (
        <WorkoutModal
          planDay={planDay}
          session={modalSession}
          onClose={() => setModalSession(null)}
          onSaved={() => { setModalSession(null); refreshLogs() }}
        />
      )}
    </>
  )
}

// ─── Session Card ─────────────────────────────────────────────────────────────

interface SessionCardProps {
  time: string
  session: {
    type: string; label: string
    exercises?: Array<{ name: string; sets?: number; reps?: string; notes?: string }>
    runDetails?: { type: string; targetDistance?: string; targetPace?: string; warmup?: string; notes?: string }
  }
  isLogged: boolean
  onLogSession: () => void
}

function SessionCard({ time, session, isLogged, onLogSession }: SessionCardProps) {
  const [expanded, setExpanded] = useState(false)
  const isAm = time === 'AM'

  return (
    <div
      className="mb-3 rounded-xl overflow-hidden transition-all"
      style={{
        background: isLogged ? 'rgba(0,255,136,0.04)' : 'var(--color-surface)',
        border: `1px solid ${isLogged ? 'rgba(0,255,136,0.2)' : 'var(--color-border-hi)'}`,
      }}
    >
      <button onClick={() => setExpanded(!expanded)} className="w-full flex items-center gap-3 p-4 text-left">
        <span
          className="label-tel px-2 py-0.5 rounded shrink-0"
          style={{
            background: isAm ? 'rgba(0,212,255,0.15)' : 'rgba(245,158,11,0.15)',
            color: isAm ? 'var(--color-cyan)' : 'var(--color-warn)',
            border: `1px solid ${isAm ? 'rgba(0,212,255,0.3)' : 'rgba(245,158,11,0.3)'}`,
          }}
        >
          {time}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate" style={{ color: 'var(--color-text-hi)' }}>
            {session.label}
          </p>
          {session.runDetails && (
            <p className="stat text-xs mt-0.5" style={{ color: 'var(--color-text-mid)' }}>
              {session.runDetails.targetDistance} · {session.runDetails.targetPace}
            </p>
          )}
        </div>
        {isLogged
          ? <span className="text-xs font-bold shrink-0 glow-mint" style={{ color: 'var(--color-mint)' }}>✓ DONE</span>
          : <span className="text-sm shrink-0" style={{ color: 'var(--color-text-lo)' }}>{expanded ? '▲' : '▼'}</span>
        }
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
          {session.runDetails && (
            <div className="mt-3 space-y-1.5 accent-bar">
              {session.runDetails.warmup && (
                <p className="text-sm" style={{ color: 'var(--color-text-mid)' }}>Warm-up: {session.runDetails.warmup}</p>
              )}
              <p className="stat text-sm font-semibold" style={{ color: 'var(--color-text-hi)' }}>
                {session.runDetails.type} · {session.runDetails.targetPace}
              </p>
              {session.runDetails.notes && (
                <p className="text-xs" style={{ color: 'var(--color-text-lo)' }}>{session.runDetails.notes}</p>
              )}
            </div>
          )}
          {session.exercises && session.exercises.length > 0 && (
            <div className="mt-3 space-y-2">
              {session.exercises.map((ex, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="label-tel w-4 mt-0.5 shrink-0">{i + 1}</span>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--color-text-hi)' }}>{ex.name}</p>
                    {(ex.sets || ex.reps) && (
                      <p className="stat text-xs" style={{ color: 'var(--color-text-mid)' }}>
                        {ex.sets && `${ex.sets}×`}{ex.reps}{ex.notes && ` · ${ex.notes}`}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          <button
            onClick={e => { e.stopPropagation(); onLogSession() }}
            className="mt-4 w-full py-3 rounded-xl text-sm font-bold tracking-wide transition-all active:scale-95 glow-cyan"
            style={isLogged
              ? { background: 'var(--color-surface-2)', color: 'var(--color-text-mid)', border: '1px solid var(--color-border-hi)' }
              : { background: 'var(--color-cyan)', color: '#050a14' }
            }
          >
            {isLogged ? 'EDIT LOG' : `MARK ${time} COMPLETE →`}
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Nutrition Card ───────────────────────────────────────────────────────────

function NutritionCard({ dayType }: { dayType: Parameters<typeof getNutritionTargets>[0] }) {
  const targets = getNutritionTargets(dayType)
  return (
    <div className="hud-card p-4 mt-3">
      <p className="label-tel mb-3">Nutrition Target</p>
      <div className="flex justify-between items-center">
        <div className="text-center">
          <p className="stat font-bold text-lg" style={{ color: 'var(--color-text-hi)' }}>{targets.min}–{targets.max}</p>
          <p className="label-tel mt-0.5">Kcal</p>
        </div>
        <div className="w-px h-8" style={{ background: 'var(--color-border-hi)' }} />
        <div className="text-center">
          <p className="stat font-bold text-lg" style={{ color: 'var(--color-cyan)' }}>{targets.proteinMin}–{targets.proteinMax}g</p>
          <p className="label-tel mt-0.5">Protein</p>
        </div>
        <div className="w-px h-8" style={{ background: 'var(--color-border-hi)' }} />
        <div className="text-center">
          <p className="text-sm" style={{ color: 'var(--color-text-mid)' }}>Carbs + Fat</p>
          <p className="label-tel mt-0.5">Fill rest</p>
        </div>
      </div>
    </div>
  )
}

// ─── Workout Modal ────────────────────────────────────────────────────────────

function WorkoutModal({ planDay, session, onClose, onSaved }: {
  planDay: PlanDay; session: 'am' | 'pm'; onClose: () => void; onSaved: () => void
}) {
  const sessionLabel = session === 'am' ? planDay.am?.label : planDay.pm?.label

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative rounded-t-3xl flex flex-col"
        style={{
          background: 'var(--color-surface)',
          borderTop: '1px solid var(--color-border-hi)',
          maxHeight: '92dvh',
          minHeight: '60dvh',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full" style={{ background: 'var(--color-border-hi)' }} />
        </div>
        <div className="flex items-center justify-between px-4 py-3 shrink-0">
          <div>
            <p className="label-tel">{session.toUpperCase()} SESSION</p>
            <p className="font-semibold text-sm mt-0.5" style={{ color: 'var(--color-text-hi)' }}>{sessionLabel}</p>
          </div>
          <button onClick={onClose} className="text-2xl leading-none w-8 h-8 flex items-center justify-center"
                  style={{ color: 'var(--color-text-lo)' }}>×</button>
        </div>
        <div className="w-full h-px shrink-0" style={{ background: 'var(--color-border)' }} />
        <div className="flex-1 min-h-0 pt-4">
          <WorkoutLogForm planDay={planDay} defaultSession={session} onSaved={onSaved} onCancel={onClose} />
        </div>
      </div>
    </div>
  )
}

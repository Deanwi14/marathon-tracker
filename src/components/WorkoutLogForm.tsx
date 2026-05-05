import { useState, useEffect } from 'react'
import {
  saveWorkoutLog,
  updateWorkoutLog,
  getWorkoutLogByDateAndSession,
  type ExerciseEntry,
  type WorkoutLog,
} from '../db'
import { getTodayDate, getWeekAndDay } from '../lib/planUtils'
import type { PlanDay, Session } from '../data/trainingPlan'

interface Props {
  planDay: PlanDay | undefined
  defaultSession: 'am' | 'pm'
  onSaved: () => void
  onCancel?: () => void
}

export function WorkoutLogForm({ planDay, defaultSession, onSaved, onCancel }: Props) {
  const today = getTodayDate()
  const weekDay = getWeekAndDay(today)

  const [selectedSession, setSelectedSession] = useState<'am' | 'pm'>(defaultSession)
  const [exercises, setExercises] = useState<ExerciseEntry[]>([])
  const [rpe, setRpe] = useState(7)
  const [energy, setEnergy] = useState(3)
  const [journal, setJournal] = useState('')
  const [saving, setSaving] = useState(false)
  const [existingLogId, setExistingLogId] = useState<number | undefined>()

  useEffect(() => {
    if (!planDay) return
    const session = selectedSession === 'am' ? planDay.am : planDay.pm
    setExercises(
      session?.exercises?.map(ex => ({
        name: ex.name,
        completed: false,
        actualSets: ex.sets,
        actualReps: ex.reps ?? '',
        actualWeight: '',
        actualPace: '',
      })) ?? []
    )
    getWorkoutLogByDateAndSession(today, selectedSession).then(existing => {
      if (existing) {
        setExistingLogId(existing.id)
        setExercises(existing.exercises)
        setRpe(existing.rpe)
        setEnergy(existing.energyLevel)
        setJournal(existing.journal)
      } else {
        setExistingLogId(undefined)
        setRpe(7)
        setEnergy(3)
        setJournal('')
      }
    })
  }, [planDay, selectedSession, today])

  const session: Session | null | undefined =
    planDay ? (selectedSession === 'am' ? planDay.am : planDay.pm) : null

  function toggleExercise(i: number) {
    setExercises(prev => prev.map((ex, idx) => idx === i ? { ...ex, completed: !ex.completed } : ex))
  }

  function updateField(i: number, field: keyof ExerciseEntry, value: string | boolean) {
    setExercises(prev => prev.map((ex, idx) => idx === i ? { ...ex, [field]: value } : ex))
  }

  async function handleSave() {
    if (!weekDay) return
    setSaving(true)
    const payload: Omit<WorkoutLog, 'id'> = {
      date: today,
      weekNum: weekDay.week,
      dayNum: weekDay.day,
      sessionLabel: session?.label ?? 'Free workout',
      sessionType: selectedSession,
      exercises,
      rpe,
      energyLevel: energy,
      journal,
      completedAt: new Date().toISOString(),
    }
    if (existingLogId !== undefined) {
      await updateWorkoutLog(existingLogId, payload)
    } else {
      await saveWorkoutLog(payload)
    }
    onSaved()
  }

  const hasAm = !!planDay?.am
  const hasPm = !!planDay?.pm

  return (
    <div className="flex flex-col h-full">
      {/* Session picker */}
      {(hasAm || hasPm) && (
        <div className="flex gap-2 mb-4 px-4">
          {hasAm && (
            <button
              onClick={() => setSelectedSession('am')}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold tracking-widest transition-all"
              style={selectedSession === 'am'
                ? { background: 'rgba(0,212,255,0.2)', color: 'var(--color-cyan)', border: '1px solid rgba(0,212,255,0.4)' }
                : { background: 'var(--color-surface-2)', color: 'var(--color-text-lo)', border: '1px solid var(--color-border)' }
              }
            >
              AM{planDay?.am ? ` · ${planDay.am.label.split(' ').slice(0, 2).join(' ')}` : ''}
            </button>
          )}
          {hasPm && (
            <button
              onClick={() => setSelectedSession('pm')}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold tracking-widest transition-all"
              style={selectedSession === 'pm'
                ? { background: 'rgba(245,158,11,0.2)', color: 'var(--color-warn)', border: '1px solid rgba(245,158,11,0.4)' }
                : { background: 'var(--color-surface-2)', color: 'var(--color-text-lo)', border: '1px solid var(--color-border)' }
              }
            >
              PM{planDay?.pm ? ` · ${planDay.pm.label.split(' ').slice(0, 2).join(' ')}` : ''}
            </button>
          )}
        </div>
      )}

      {existingLogId !== undefined && (
        <p className="label-tel px-4 mb-3" style={{ color: 'var(--color-cyan)' }}>
          ↺ Editing existing log
        </p>
      )}

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-4 space-y-5 pb-4">
        {/* Session detail */}
        {session && (
          <div className="hud-card p-3.5 accent-bar">
            <p className="font-semibold text-sm" style={{ color: 'var(--color-text-hi)' }}>{session.label}</p>
            {session.runDetails && (
              <div className="mt-1.5 space-y-0.5">
                {session.runDetails.targetDistance && (
                  <p className="stat text-xs" style={{ color: 'var(--color-text-mid)' }}>
                    {session.runDetails.targetDistance} · {session.runDetails.targetPace}
                  </p>
                )}
                {session.runDetails.notes && (
                  <p className="text-xs mt-1" style={{ color: 'var(--color-text-lo)' }}>{session.runDetails.notes}</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Exercises */}
        {exercises.length > 0 && (
          <div>
            <p className="label-tel mb-2">Exercises</p>
            <div className="space-y-2.5">
              {exercises.map((ex, i) => (
                <div key={i} className="rounded-xl border p-3 transition-all"
                     style={ex.completed
                       ? { background: 'rgba(0,255,136,0.07)', border: '1px solid rgba(0,255,136,0.25)' }
                       : { background: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }
                     }>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleExercise(i)}
                      className="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all"
                      style={ex.completed
                        ? { background: 'var(--color-mint)', borderColor: 'var(--color-mint)', color: '#050a14' }
                        : { borderColor: 'var(--color-border-hi)' }
                      }
                    >
                      {ex.completed && <span className="text-xs leading-none font-bold">✓</span>}
                    </button>
                    <p className="font-medium text-sm" style={{ color: ex.completed ? 'var(--color-mint)' : 'var(--color-text-hi)' }}>
                      {ex.name}
                    </p>
                  </div>
                  {ex.completed && (
                    <div className="mt-2.5 grid grid-cols-2 gap-2 pl-9">
                      <div>
                        <label className="label-tel block mb-1">Sets × Reps</label>
                        <input
                          type="text"
                          value={ex.actualReps ?? ''}
                          onChange={e => updateField(i, 'actualReps', e.target.value)}
                          placeholder={`${ex.actualSets ?? '3'} × reps`}
                          className="w-full rounded-lg px-2.5 py-1.5 text-sm outline-none"
                          style={{ background: 'var(--color-surface)', color: 'var(--color-text-hi)', border: '1px solid var(--color-border-hi)' }}
                        />
                      </div>
                      <div>
                        <label className="label-tel block mb-1">Weight / Pace</label>
                        <input
                          type="text"
                          value={ex.actualWeight ?? ''}
                          onChange={e => updateField(i, 'actualWeight', e.target.value)}
                          placeholder="135 lbs"
                          className="w-full rounded-lg px-2.5 py-1.5 text-sm outline-none"
                          style={{ background: 'var(--color-surface)', color: 'var(--color-text-hi)', border: '1px solid var(--color-border-hi)' }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* RPE */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="label-tel">RPE — Effort</p>
            <span className="stat font-bold text-sm" style={{ color: 'var(--color-cyan)' }}>{rpe} / 10</span>
          </div>
          <input
            type="range" min={1} max={10} value={rpe}
            onChange={e => setRpe(Number(e.target.value))}
            className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
            style={{ accentColor: 'var(--color-cyan)', background: 'var(--color-surface-2)' }}
          />
          <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--color-text-lo)' }}>
            <span>EASY</span><span>MAX</span>
          </div>
        </div>

        {/* Energy */}
        <div>
          <p className="label-tel mb-2">Energy Level</p>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map(n => (
              <button
                key={n}
                onClick={() => setEnergy(n)}
                className="flex-1 py-2.5 rounded-xl text-lg transition-all"
                style={energy >= n
                  ? { background: 'rgba(245,158,11,0.25)', border: '1px solid rgba(245,158,11,0.4)' }
                  : { background: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }
                }
              >⚡</button>
            ))}
          </div>
        </div>

        {/* Journal */}
        <div>
          <p className="label-tel mb-2">Mindset &amp; Feelings</p>
          <textarea
            value={journal}
            onChange={e => setJournal(e.target.value)}
            placeholder="How did this session feel? Mindset, breakthroughs, struggles..."
            rows={4}
            className="w-full rounded-xl px-4 py-3 text-sm resize-none outline-none"
            style={{
              background: 'var(--color-surface-2)',
              color: 'var(--color-text-hi)',
              border: '1px solid var(--color-border-hi)',
            }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 pt-3 pb-2 flex gap-3 border-t shrink-0" style={{ borderColor: 'var(--color-border)' }}>
        {onCancel && (
          <button onClick={onCancel} className="flex-1 py-3.5 rounded-xl text-sm font-bold tracking-wide transition-all active:scale-95"
                  style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-mid)', border: '1px solid var(--color-border-hi)' }}>
            CANCEL
          </button>
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 py-3.5 rounded-xl text-sm font-bold tracking-wide active:scale-95 transition-all glow-cyan"
          style={{ background: 'var(--color-cyan)', color: '#050a14', opacity: saving ? 0.5 : 1 }}
        >
          {saving ? 'SAVING…' : existingLogId !== undefined ? 'UPDATE LOG' : 'SAVE WORKOUT'}
        </button>
      </div>
    </div>
  )
}

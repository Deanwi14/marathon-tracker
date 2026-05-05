import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentPlanDay } from '../lib/planUtils'
import { saveWorkoutLog, getWorkoutLogByDate, type ExerciseEntry } from '../db'
import { getTodayDate, getWeekAndDay } from '../lib/planUtils'
import type { PlanDay, Session } from '../data/trainingPlan'

export function LogWorkout() {
  const navigate = useNavigate()
  const today = getTodayDate()
  const weekDay = getWeekAndDay(today)
  const [planDay, setPlanDay] = useState<PlanDay | undefined>()
  const [selectedSession, setSelectedSession] = useState<'am' | 'pm'>('am')
  const [exercises, setExercises] = useState<ExerciseEntry[]>([])
  const [rpe, setRpe] = useState(7)
  const [energy, setEnergy] = useState(3)
  const [journal, setJournal] = useState('')
  const [saved, setSaved] = useState(false)
  const [alreadyLogged, setAlreadyLogged] = useState(false)

  useEffect(() => {
    const day = getCurrentPlanDay()
    setPlanDay(day)
    getWorkoutLogByDate(today).then(log => {
      if (log) setAlreadyLogged(true)
    })
  }, [today])

  useEffect(() => {
    if (!planDay) return
    const session = selectedSession === 'am' ? planDay.am : planDay.pm
    if (session?.exercises) {
      setExercises(
        session.exercises.map(ex => ({
          name: ex.name,
          completed: false,
          actualSets: ex.sets,
          actualReps: ex.reps ?? '',
          actualWeight: '',
          actualPace: '',
        }))
      )
    } else {
      setExercises([])
    }
  }, [planDay, selectedSession])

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
    await saveWorkoutLog({
      date: today,
      weekNum: weekDay.week,
      dayNum: weekDay.day,
      sessionLabel: session?.label ?? 'Free workout',
      exercises,
      rpe,
      energyLevel: energy,
      journal,
      completedAt: new Date().toISOString(),
    })
    setSaved(true)
    setTimeout(() => navigate('/'), 1200)
  }

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <div className="text-5xl mb-4">✅</div>
        <p className="text-white font-bold text-xl">Workout Logged!</p>
        <p className="text-white/50 text-sm mt-1">Great work today.</p>
      </div>
    )
  }

  if (alreadyLogged) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <div className="text-5xl mb-4">📋</div>
        <p className="text-white font-bold text-xl">Already logged today</p>
        <p className="text-white/50 text-sm mt-1">Check History to review your entry.</p>
        <button onClick={() => navigate('/')} className="mt-6 px-6 py-3 bg-white/10 rounded-2xl text-white">
          Back to Today
        </button>
      </div>
    )
  }

  return (
    <div className="px-4 pt-6 pb-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="text-white/50 text-2xl leading-none">‹</button>
        <h1 className="text-xl font-bold text-white">Log Workout</h1>
      </div>

      {/* Session picker */}
      {planDay && (planDay.am || planDay.pm) && (
        <div className="flex gap-2 mb-5">
          {planDay.am && (
            <button
              onClick={() => setSelectedSession('am')}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                selectedSession === 'am'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/10 text-white/60'
              }`}
            >
              AM · {planDay.am.label.split(' ').slice(0, 2).join(' ')}
            </button>
          )}
          {planDay.pm && (
            <button
              onClick={() => setSelectedSession('pm')}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                selectedSession === 'pm'
                  ? 'bg-orange-600 text-white'
                  : 'bg-white/10 text-white/60'
              }`}
            >
              PM · {planDay.pm.label.split(' ').slice(0, 2).join(' ')}
            </button>
          )}
        </div>
      )}

      {/* Session details */}
      {session && (
        <div className="rounded-2xl bg-white/5 border border-white/10 p-4 mb-5">
          <p className="text-white font-semibold">{session.label}</p>
          {session.runDetails && (
            <div className="mt-2 space-y-1">
              {session.runDetails.targetDistance && (
                <p className="text-white/60 text-sm">Distance: {session.runDetails.targetDistance}</p>
              )}
              {session.runDetails.targetPace && (
                <p className="text-white/60 text-sm">Pace: {session.runDetails.targetPace}</p>
              )}
              {session.runDetails.notes && (
                <p className="text-white/50 text-xs mt-1">{session.runDetails.notes}</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Exercises */}
      {exercises.length > 0 && (
        <div className="mb-5">
          <p className="text-white/50 text-xs font-semibold uppercase tracking-wide mb-3">Exercises</p>
          <div className="space-y-3">
            {exercises.map((ex, i) => (
              <div key={i} className={`rounded-xl border p-3.5 transition-all ${
                ex.completed ? 'bg-green-500/10 border-green-500/30' : 'bg-white/5 border-white/10'
              }`}>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleExercise(i)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                      ex.completed ? 'bg-green-500 border-green-500 text-white' : 'border-white/30'
                    }`}
                  >
                    {ex.completed && <span className="text-xs">✓</span>}
                  </button>
                  <p className={`font-medium text-sm ${ex.completed ? 'text-green-400' : 'text-white'}`}>
                    {ex.name}
                  </p>
                </div>
                {ex.completed && (
                  <div className="mt-3 grid grid-cols-2 gap-2 pl-9">
                    <div>
                      <label className="text-white/40 text-xs">Sets × Reps</label>
                      <input
                        type="text"
                        value={ex.actualReps ?? ''}
                        onChange={e => updateField(i, 'actualReps', e.target.value)}
                        placeholder={`${ex.actualSets ?? '3'} × ${ex.actualReps ?? '10'}`}
                        className="w-full mt-1 bg-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-white/30 outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="text-white/40 text-xs">Weight / Pace</label>
                      <input
                        type="text"
                        value={ex.actualWeight ?? ''}
                        onChange={e => updateField(i, 'actualWeight', e.target.value)}
                        placeholder="e.g. 135 lbs"
                        className="w-full mt-1 bg-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-white/30 outline-none focus:ring-1 focus:ring-blue-500"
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
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <p className="text-white/50 text-xs font-semibold uppercase tracking-wide">RPE (Effort)</p>
          <span className="text-white font-bold">{rpe}/10</span>
        </div>
        <input
          type="range"
          min={1}
          max={10}
          value={rpe}
          onChange={e => setRpe(Number(e.target.value))}
          className="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer accent-blue-500"
        />
        <div className="flex justify-between text-white/30 text-xs mt-1">
          <span>Easy</span>
          <span>Max</span>
        </div>
      </div>

      {/* Energy Level */}
      <div className="mb-5">
        <p className="text-white/50 text-xs font-semibold uppercase tracking-wide mb-2">Energy Level</p>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map(n => (
            <button
              key={n}
              onClick={() => setEnergy(n)}
              className={`flex-1 py-2.5 rounded-xl text-lg transition-all ${
                energy >= n ? 'bg-yellow-500/80' : 'bg-white/10'
              }`}
            >
              ⚡
            </button>
          ))}
        </div>
      </div>

      {/* Journal */}
      <div className="mb-6">
        <p className="text-white/50 text-xs font-semibold uppercase tracking-wide mb-2">
          Mindset &amp; Feelings
        </p>
        <textarea
          value={journal}
          onChange={e => setJournal(e.target.value)}
          placeholder="How did this session feel? What was your mindset? Any breakthroughs or struggles..."
          rows={5}
          className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm placeholder-white/30 outline-none focus:ring-1 focus:ring-blue-500 resize-none"
        />
      </div>

      <button
        onClick={handleSave}
        className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl text-base active:scale-95 transition-transform"
      >
        Save Workout
      </button>
    </div>
  )
}

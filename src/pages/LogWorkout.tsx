import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentPlanDay } from '../lib/planUtils'
import { WorkoutLogForm } from '../components/WorkoutLogForm'
import type { PlanDay } from '../data/trainingPlan'

export function LogWorkout() {
  const navigate = useNavigate()
  const [planDay, setPlanDay] = useState<PlanDay | undefined>()
  const [saved, setSaved] = useState(false)

  useEffect(() => { setPlanDay(getCurrentPlanDay()) }, [])

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 gap-3">
        <p className="stat text-5xl" style={{ color: 'var(--color-mint)' }}>✓</p>
        <p className="font-bold text-xl tracking-wide" style={{ color: 'var(--color-text-hi)' }}>WORKOUT LOGGED</p>
        <p className="label-tel">Great work today.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-dvh">
      <div className="flex items-center gap-3 px-4 pt-6 pb-4 shrink-0">
        <button onClick={() => navigate(-1)} className="text-2xl leading-none" style={{ color: 'var(--color-text-lo)' }}>‹</button>
        <h1 className="text-lg font-bold tracking-widest" style={{ color: 'var(--color-text-hi)' }}>LOG WORKOUT</h1>
      </div>
      <div className="flex-1 min-h-0">
        <WorkoutLogForm
          planDay={planDay}
          defaultSession="am"
          onSaved={() => { setSaved(true); setTimeout(() => navigate('/'), 1200) }}
          onCancel={() => navigate(-1)}
        />
      </div>
    </div>
  )
}

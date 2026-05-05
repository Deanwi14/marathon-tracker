import { useState, useEffect } from 'react'
import { getAllWorkoutLogs, getAllNutritionLogs, getAllCheckins, type WorkoutLog, type NutritionLog, type WeeklyCheckin } from '../db'
import { formatDate } from '../lib/planUtils'

type Tab = 'workouts' | 'nutrition' | 'checkins'

export function History() {
  const [tab, setTab] = useState<Tab>('workouts')
  const [workouts, setWorkouts] = useState<WorkoutLog[]>([])
  const [nutrition, setNutrition] = useState<NutritionLog[]>([])
  const [checkins, setCheckins] = useState<WeeklyCheckin[]>([])

  useEffect(() => {
    getAllWorkoutLogs().then(setWorkouts)
    getAllNutritionLogs().then(setNutrition)
    getAllCheckins().then(setCheckins)
  }, [])

  return (
    <div className="px-4 pt-6 pb-4 max-w-lg mx-auto">
      <h1 className="text-lg font-bold tracking-widest mb-5" style={{ color: 'var(--color-text-hi)' }}>HISTORY</h1>

      {/* Tab bar */}
      <div className="flex gap-1 rounded-xl p-1 mb-5" style={{ background: 'var(--color-surface-2)' }}>
        {(['workouts', 'nutrition', 'checkins'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
                  className="flex-1 py-2 rounded-lg text-xs font-bold tracking-widest capitalize transition-all"
                  style={tab === t
                    ? { background: 'var(--color-surface)', color: 'var(--color-cyan)', border: '1px solid var(--color-border-hi)' }
                    : { color: 'var(--color-text-lo)' }
                  }>
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {tab === 'workouts' && (
        <div className="space-y-3">
          {workouts.length === 0 && <EmptyState message="No workouts logged yet." />}
          {workouts.map(log => <WorkoutCard key={log.id} log={log} />)}
        </div>
      )}
      {tab === 'nutrition' && (
        <div className="space-y-3">
          {nutrition.length === 0 && <EmptyState message="No nutrition logged yet." />}
          {nutrition.map(log => <NutritionCard key={log.id} log={log} />)}
        </div>
      )}
      {tab === 'checkins' && (
        <div className="space-y-3">
          {checkins.length === 0 && <EmptyState message="No check-ins yet." />}
          {checkins.map(c => <CheckinCard key={c.id} checkin={c} />)}
        </div>
      )}
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="hud-card p-8 text-center">
      <p className="label-tel">{message}</p>
    </div>
  )
}

function WorkoutCard({ log }: { log: WorkoutLog }) {
  const [expanded, setExpanded] = useState(false)
  const completed = log.exercises.filter(e => e.completed).length
  const total = log.exercises.length
  const sessionColor = log.sessionType === 'pm' ? 'var(--color-warn)' : 'var(--color-cyan)'

  return (
    <div className="hud-card overflow-hidden">
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 text-left">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              {log.sessionType && (
                <span className="label-tel px-1.5 py-0.5 rounded" style={{ background: `${sessionColor}20`, color: sessionColor }}>
                  {log.sessionType.toUpperCase()}
                </span>
              )}
              <p className="font-semibold text-sm truncate" style={{ color: 'var(--color-text-hi)' }}>{log.sessionLabel}</p>
            </div>
            <p className="label-tel">{formatDate(log.date)}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="stat text-xs" style={{ color: 'var(--color-text-mid)' }}>RPE {log.rpe}</span>
            <span>{'⚡'.repeat(log.energyLevel)}</span>
            <span className="text-sm" style={{ color: 'var(--color-text-lo)' }}>{expanded ? '▲' : '▼'}</span>
          </div>
        </div>
        {total > 0 && (
          <div className="mt-2.5 flex items-center gap-2">
            <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-2)' }}>
              <div className="h-full rounded-full" style={{ width: `${(completed / total) * 100}%`, background: 'var(--color-mint)' }} />
            </div>
            <span className="label-tel">{completed}/{total}</span>
          </div>
        )}
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
          {log.exercises.length > 0 && (
            <div className="mt-3">
              <p className="label-tel mb-2">Exercises</p>
              <div className="space-y-1.5">
                {log.exercises.map((ex, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm"
                       style={{ color: ex.completed ? 'var(--color-text-hi)' : 'var(--color-text-lo)' }}>
                    <span style={{ color: ex.completed ? 'var(--color-mint)' : undefined }}>{ex.completed ? '✓' : '○'}</span>
                    <span className="flex-1">{ex.name}</span>
                    {ex.actualReps && <span className="stat text-xs" style={{ color: 'var(--color-text-mid)' }}>{ex.actualReps}</span>}
                    {ex.actualWeight && <span className="stat text-xs" style={{ color: 'var(--color-text-mid)' }}>{ex.actualWeight}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
          {log.journal && (
            <div className="mt-4">
              <p className="label-tel mb-2">Journal</p>
              <p className="text-sm leading-relaxed rounded-xl p-3 italic"
                 style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-mid)', borderLeft: '2px solid var(--color-cyan)' }}>
                "{log.journal}"
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function NutritionCard({ log }: { log: NutritionLog }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="hud-card overflow-hidden">
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 text-left">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-sm" style={{ color: 'var(--color-text-hi)' }}>{formatDate(log.date)}</p>
            <p className="stat text-xs mt-0.5" style={{ color: 'var(--color-text-mid)' }}>
              {log.calories} kcal · <span style={{ color: 'var(--color-cyan)' }}>{log.protein}g protein</span>
            </p>
          </div>
          <span className="text-sm" style={{ color: 'var(--color-text-lo)' }}>{expanded ? '▲' : '▼'}</span>
        </div>
      </button>
      {expanded && (
        <div className="px-4 pb-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <div className="mt-3 grid grid-cols-4 gap-2 text-center">
            <MacroStat label="CAL" value={log.calories} unit="kcal" color="var(--color-text-hi)" />
            <MacroStat label="PRO" value={log.protein} unit="g" color="var(--color-cyan)" />
            <MacroStat label="CARB" value={log.carbs} unit="g" color="var(--color-warn)" />
            <MacroStat label="FAT" value={log.fat} unit="g" color="#a78bfa" />
          </div>
          {log.water > 0 && (
            <p className="stat text-xs mt-3 text-center" style={{ color: 'var(--color-text-mid)' }}>{log.water} oz water</p>
          )}
          {log.notes && (
            <p className="text-sm mt-3 rounded-xl p-3" style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-mid)' }}>
              {log.notes}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function MacroStat({ label, value, unit, color }: { label: string; value: number; unit: string; color: string }) {
  return (
    <div className="rounded-lg p-2" style={{ background: 'var(--color-surface-2)' }}>
      <p className="stat font-bold text-sm" style={{ color }}>{value}</p>
      <p className="label-tel">{unit}</p>
      <p className="label-tel">{label}</p>
    </div>
  )
}

function CheckinCard({ checkin }: { checkin: WeeklyCheckin }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="hud-card overflow-hidden">
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 text-left">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-sm" style={{ color: 'var(--color-text-hi)' }}>Week {checkin.weekNum}</p>
            <p className="stat text-xs mt-0.5" style={{ color: 'var(--color-text-mid)' }}>
              {formatDate(checkin.date)} · {checkin.weight} lbs
            </p>
          </div>
          <div className="flex items-center gap-2">
            {checkin.cmjHeight && (
              <span className="stat text-xs font-bold glow-mint" style={{ color: 'var(--color-mint)' }}>
                CMJ {checkin.cmjHeight}"
              </span>
            )}
            <span className="text-sm" style={{ color: 'var(--color-text-lo)' }}>{expanded ? '▲' : '▼'}</span>
          </div>
        </div>
      </button>
      {expanded && (
        <div className="px-4 pb-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg p-2" style={{ background: 'var(--color-surface-2)' }}>
              <p className="stat font-bold" style={{ color: 'var(--color-text-hi)' }}>{checkin.weight}</p>
              <p className="label-tel">lbs</p>
            </div>
            <div className="rounded-lg p-2" style={{ background: 'var(--color-surface-2)' }}>
              <p className="stat font-bold" style={{ color: 'var(--color-text-hi)' }}>{checkin.waist}"</p>
              <p className="label-tel">waist</p>
            </div>
            {checkin.cmjHeight ? (
              <div className="rounded-lg p-2 glow-mint"
                   style={{ background: 'rgba(0,255,136,0.07)', border: '1px solid rgba(0,255,136,0.25)' }}>
                <p className="stat font-bold" style={{ color: 'var(--color-mint)' }}>{checkin.cmjHeight}"</p>
                <p className="label-tel" style={{ color: 'var(--color-mint)' }}>CMJ</p>
              </div>
            ) : <div />}
          </div>
          {checkin.notes && (
            <p className="text-sm mt-3 rounded-xl p-3" style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-mid)' }}>
              {checkin.notes}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

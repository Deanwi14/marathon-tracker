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
      <h1 className="text-2xl font-bold text-white mb-5">History</h1>

      {/* Tab selector */}
      <div className="flex gap-1 bg-white/5 rounded-xl p-1 mb-5">
        {(['workouts', 'nutrition', 'checkins'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold capitalize transition-all ${
              tab === t ? 'bg-white/20 text-white' : 'text-white/40'
            }`}
          >
            {t}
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
    <div className="rounded-2xl bg-white/5 border border-white/10 p-8 text-center">
      <p className="text-white/40 text-sm">{message}</p>
    </div>
  )
}

function WorkoutCard({ log }: { log: WorkoutLog }) {
  const [expanded, setExpanded] = useState(false)
  const completed = log.exercises.filter(e => e.completed).length
  const total = log.exercises.length

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 text-left">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-sm truncate">{log.sessionLabel}</p>
            <p className="text-white/50 text-xs mt-0.5">{formatDate(log.date)}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-white/50 text-xs">RPE {log.rpe}</span>
            {'⚡'.repeat(log.energyLevel)}
            <span className="text-white/30 text-sm">{expanded ? '▲' : '▼'}</span>
          </div>
        </div>
        {total > 0 && (
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 rounded-full" style={{ width: `${(completed / total) * 100}%` }} />
            </div>
            <span className="text-white/40 text-xs">{completed}/{total}</span>
          </div>
        )}
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-white/5 space-y-3">
          {log.exercises.length > 0 && (
            <div className="mt-3">
              <p className="text-white/40 text-xs font-semibold uppercase tracking-wide mb-2">Exercises</p>
              <div className="space-y-1.5">
                {log.exercises.map((ex, i) => (
                  <div key={i} className={`flex items-center gap-2 text-sm ${ex.completed ? 'text-white' : 'text-white/30'}`}>
                    <span>{ex.completed ? '✓' : '○'}</span>
                    <span className="flex-1">{ex.name}</span>
                    {ex.actualReps && <span className="text-white/50 text-xs">{ex.actualReps}</span>}
                    {ex.actualWeight && <span className="text-white/50 text-xs">{ex.actualWeight}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
          {log.journal && (
            <div className="mt-3">
              <p className="text-white/40 text-xs font-semibold uppercase tracking-wide mb-2">Journal</p>
              <p className="text-white/80 text-sm leading-relaxed bg-white/5 rounded-xl p-3 italic">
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
    <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 text-left">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white font-semibold text-sm">{formatDate(log.date)}</p>
            <p className="text-white/50 text-xs mt-0.5">{log.calories} cal · {log.protein}g protein</p>
          </div>
          <span className="text-white/30 text-sm">{expanded ? '▲' : '▼'}</span>
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-white/5">
          <div className="mt-3 grid grid-cols-4 gap-3 text-center">
            <MacroStat label="Calories" value={log.calories} unit="kcal" />
            <MacroStat label="Protein" value={log.protein} unit="g" />
            <MacroStat label="Carbs" value={log.carbs} unit="g" />
            <MacroStat label="Fat" value={log.fat} unit="g" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="text-center bg-white/5 rounded-xl p-2">
              <p className="text-white font-semibold">{log.water}</p>
              <p className="text-white/40 text-xs">oz water</p>
            </div>
          </div>
          {log.notes && (
            <p className="text-white/60 text-sm mt-3 bg-white/5 rounded-xl p-3">{log.notes}</p>
          )}
        </div>
      )}
    </div>
  )
}

function MacroStat({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="bg-white/5 rounded-xl p-2">
      <p className="text-white font-semibold text-sm">{value}</p>
      <p className="text-white/40 text-xs">{unit}</p>
      <p className="text-white/30 text-xs">{label}</p>
    </div>
  )
}

function CheckinCard({ checkin }: { checkin: WeeklyCheckin }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 text-left">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white font-semibold text-sm">Week {checkin.weekNum}</p>
            <p className="text-white/50 text-xs mt-0.5">{formatDate(checkin.date)} · {checkin.weight} lbs</p>
          </div>
          <div className="flex items-center gap-2">
            {checkin.cmjHeight && (
              <span className="text-yellow-400 text-xs font-bold">CMJ {checkin.cmjHeight}"</span>
            )}
            <span className="text-white/30 text-sm">{expanded ? '▲' : '▼'}</span>
          </div>
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-white/5">
          <div className="mt-3 grid grid-cols-3 gap-3 text-center">
            <div className="bg-white/5 rounded-xl p-2">
              <p className="text-white font-semibold">{checkin.weight}</p>
              <p className="text-white/40 text-xs">lbs</p>
            </div>
            <div className="bg-white/5 rounded-xl p-2">
              <p className="text-white font-semibold">{checkin.waist}"</p>
              <p className="text-white/40 text-xs">waist</p>
            </div>
            {checkin.cmjHeight ? (
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-2">
                <p className="text-yellow-400 font-semibold">{checkin.cmjHeight}"</p>
                <p className="text-white/40 text-xs">CMJ</p>
              </div>
            ) : <div />}
          </div>
          {checkin.notes && (
            <p className="text-white/60 text-sm mt-3 bg-white/5 rounded-xl p-3">{checkin.notes}</p>
          )}
        </div>
      )}
    </div>
  )
}

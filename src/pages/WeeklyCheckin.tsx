import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentPlanDay, getTodayDate, getWeekAndDay } from '../lib/planUtils'
import { saveWeeklyCheckin, getCheckinByWeek } from '../db'

export function WeeklyCheckin() {
  const navigate = useNavigate()
  const today = getTodayDate()
  const weekDay = getWeekAndDay(today)
  const planDay = getCurrentPlanDay()
  const isCmjDay = planDay?.cmjTestDay ?? false

  const [weight, setWeight] = useState('')
  const [waist, setWaist] = useState('')
  const [cmj, setCmj] = useState('')
  const [notes, setNotes] = useState('')
  const [saved, setSaved] = useState(false)
  const [alreadyLogged, setAlreadyLogged] = useState(false)

  useEffect(() => {
    if (!weekDay) return
    getCheckinByWeek(weekDay.week).then(log => { if (log) setAlreadyLogged(true) })
  }, [weekDay])

  async function handleSave() {
    if (!weekDay) return
    await saveWeeklyCheckin({
      weekNum: weekDay.week,
      date: today,
      weight: Number(weight) || 0,
      waist: Number(waist) || 0,
      cmjHeight: cmj ? Number(cmj) : undefined,
      notes,
    })
    setSaved(true)
    setTimeout(() => navigate('/'), 1200)
  }

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 gap-3">
        <p className="stat text-5xl" style={{ color: 'var(--color-mint)' }}>✓</p>
        <p className="font-bold text-xl tracking-wide" style={{ color: 'var(--color-text-hi)' }}>CHECK-IN SAVED</p>
        {cmj && <p className="label-tel">CMJ: {cmj}"</p>}
      </div>
    )
  }

  if (alreadyLogged) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center gap-4">
        <p className="font-bold text-xl" style={{ color: 'var(--color-text-hi)' }}>Already checked in this week</p>
        <button onClick={() => navigate('/')}
                className="px-6 py-3 rounded-xl text-sm font-bold tracking-wide"
                style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-mid)', border: '1px solid var(--color-border-hi)' }}>
          BACK
        </button>
      </div>
    )
  }

  return (
    <div className="px-4 pt-6 pb-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="text-2xl leading-none" style={{ color: 'var(--color-text-lo)' }}>‹</button>
        <div>
          <h1 className="text-lg font-bold tracking-widest" style={{ color: 'var(--color-text-hi)' }}>WEEKLY CHECK-IN</h1>
          {weekDay && <p className="label-tel mt-0.5">Week {weekDay.week} of 20</p>}
        </div>
      </div>

      {isCmjDay && (
        <div className="rounded-xl p-4 mb-5 glow-mint"
             style={{ background: 'rgba(0,255,136,0.07)', border: '1px solid rgba(0,255,136,0.3)' }}>
          <p className="font-bold text-sm" style={{ color: 'var(--color-mint)' }}>⚡ CMJ TEST DAY</p>
          <p className="text-xs mt-1" style={{ color: 'var(--color-text-mid)' }}>
            Perform 3 max countermovement jumps. Record your best height below.
          </p>
        </div>
      )}

      <div className="space-y-2.5 mb-5">
        <CheckinField label="Body Weight" value={weight} onChange={setWeight} unit="lbs" placeholder="e.g. 185" />
        <CheckinField label="Waist" value={waist} onChange={setWaist} unit="in" placeholder="e.g. 34.5" />
        {isCmjDay && (
          <CheckinField label="CMJ Height" value={cmj} onChange={setCmj} unit="in" placeholder='e.g. 33"' highlight />
        )}
      </div>

      <div className="mb-6">
        <p className="label-tel mb-2">Weekly Notes</p>
        <textarea value={notes} onChange={e => setNotes(e.target.value)}
          placeholder="How was this week? Energy, soreness, sleep, stress..."
          rows={5}
          className="w-full rounded-xl px-4 py-3 text-sm resize-none outline-none"
          style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-hi)', border: '1px solid var(--color-border-hi)' }} />
      </div>

      <button onClick={handleSave} disabled={!weight}
              className="w-full py-4 rounded-xl text-sm font-bold tracking-wide active:scale-95 transition-all"
              style={{ background: '#6366f1', color: '#f0f0ff', opacity: !weight ? 0.4 : 1 }}>
        SAVE CHECK-IN
      </button>
    </div>
  )
}

function CheckinField({ label, value, onChange, unit, placeholder, highlight }: {
  label: string; value: string; onChange: (v: string) => void
  unit: string; placeholder: string; highlight?: boolean
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl px-4 py-3.5"
         style={{
           background: highlight ? 'rgba(0,255,136,0.07)' : 'var(--color-surface-2)',
           border: `1px solid ${highlight ? 'rgba(0,255,136,0.35)' : 'var(--color-border)'}`,
         }}>
      <label className="label-tel w-28 shrink-0" style={{ color: highlight ? 'var(--color-mint)' : undefined }}>
        {label}
      </label>
      <input type="number" inputMode="decimal" value={value} onChange={e => onChange(e.target.value)}
             placeholder={placeholder}
             className="flex-1 bg-transparent text-sm text-right outline-none"
             style={{ color: 'var(--color-text-hi)' }} />
      <span className="label-tel w-6 text-right">{unit}</span>
    </div>
  )
}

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
    getCheckinByWeek(weekDay.week).then(log => {
      if (log) setAlreadyLogged(true)
    })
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
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <div className="text-5xl mb-4">📊</div>
        <p className="text-white font-bold text-xl">Check-In Saved!</p>
        {cmj && <p className="text-white/50 text-sm mt-1">CMJ: {cmj}" recorded</p>}
      </div>
    )
  }

  if (alreadyLogged) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <div className="text-5xl mb-4">📋</div>
        <p className="text-white font-bold text-xl">Already checked in this week</p>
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
        <div>
          <h1 className="text-xl font-bold text-white">Weekly Check-In</h1>
          {weekDay && <p className="text-white/50 text-xs">Week {weekDay.week} of 20</p>}
        </div>
      </div>

      {isCmjDay && (
        <div className="rounded-2xl bg-yellow-500/10 border border-yellow-500/30 p-4 mb-5">
          <p className="text-yellow-400 font-bold text-sm">⚡ CMJ Test Day</p>
          <p className="text-white/60 text-xs mt-1">
            Perform 3 max countermovement jumps. Record your best height below.
          </p>
        </div>
      )}

      <div className="space-y-3 mb-5">
        <CheckinField label="Body Weight" value={weight} onChange={setWeight} unit="lbs" placeholder="e.g. 185" />
        <CheckinField label="Waist" value={waist} onChange={setWaist} unit="in" placeholder="e.g. 34.5" />
        {isCmjDay && (
          <CheckinField label="CMJ Height" value={cmj} onChange={setCmj} unit="in" placeholder='e.g. 33"' highlight />
        )}
      </div>

      <div className="mb-6">
        <p className="text-white/50 text-xs font-semibold uppercase tracking-wide mb-2">Weekly Notes</p>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="How was this week overall? Energy, soreness, sleep, stress, anything notable..."
          rows={5}
          className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm placeholder-white/30 outline-none focus:ring-1 focus:ring-blue-500 resize-none"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={!weight}
        className="w-full py-4 bg-purple-600 text-white font-bold rounded-2xl text-base active:scale-95 transition-transform disabled:opacity-40"
      >
        Save Check-In
      </button>
    </div>
  )
}

function CheckinField({ label, value, onChange, unit, placeholder, highlight }: {
  label: string
  value: string
  onChange: (v: string) => void
  unit: string
  placeholder: string
  highlight?: boolean
}) {
  return (
    <div className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 ${
      highlight ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-white/5 border-white/10'
    }`}>
      <label className={`text-sm w-28 shrink-0 ${highlight ? 'text-yellow-400 font-semibold' : 'text-white/60'}`}>
        {label}
      </label>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent text-white text-sm text-right outline-none placeholder-white/20"
      />
      <span className="text-white/40 text-sm w-6 text-right">{unit}</span>
    </div>
  )
}

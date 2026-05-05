import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentPlanDay, getNutritionTargets, getTodayDate } from '../lib/planUtils'
import { saveNutritionLog, getNutritionLogByDate } from '../db'

export function LogNutrition() {
  const navigate = useNavigate()
  const today = getTodayDate()
  const planDay = getCurrentPlanDay()
  const targets = planDay
    ? getNutritionTargets(planDay.dayType)
    : { min: 2200, max: 2400, proteinMin: 220, proteinMax: 230 }

  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [water, setWater] = useState('')
  const [notes, setNotes] = useState('')
  const [saved, setSaved] = useState(false)
  const [alreadyLogged, setAlreadyLogged] = useState(false)

  useEffect(() => {
    getNutritionLogByDate(today).then(log => { if (log) setAlreadyLogged(true) })
  }, [today])

  async function handleSave() {
    await saveNutritionLog({
      date: today,
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
      water: Number(water) || 0,
      notes,
    })
    setSaved(true)
    setTimeout(() => navigate('/'), 1200)
  }

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 gap-3">
        <p className="stat text-5xl" style={{ color: 'var(--color-mint)' }}>✓</p>
        <p className="font-bold text-xl tracking-wide" style={{ color: 'var(--color-text-hi)' }}>NUTRITION LOGGED</p>
      </div>
    )
  }

  if (alreadyLogged) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center gap-4">
        <p className="font-bold text-xl" style={{ color: 'var(--color-text-hi)' }}>Already logged today</p>
        <p className="label-tel">Check History to review your entry.</p>
        <button onClick={() => navigate('/')}
                className="px-6 py-3 rounded-xl text-sm font-bold tracking-wide"
                style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-mid)', border: '1px solid var(--color-border-hi)' }}>
          BACK
        </button>
      </div>
    )
  }

  const calNum = Number(calories)
  const targetMid = (targets.min + targets.max) / 2
  const calPct = calNum > 0 ? Math.min((calNum / targetMid) * 100, 130) : 0
  const calColor = calNum < targets.min ? 'var(--color-warn)' : calNum > targets.max ? 'var(--color-danger)' : 'var(--color-mint)'

  return (
    <div className="px-4 pt-6 pb-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="text-2xl leading-none" style={{ color: 'var(--color-text-lo)' }}>‹</button>
        <h1 className="text-lg font-bold tracking-widest" style={{ color: 'var(--color-text-hi)' }}>LOG NUTRITION</h1>
      </div>

      {/* Target */}
      <div className="hud-card p-4 mb-5 accent-bar">
        <p className="label-tel mb-1">Today's Target</p>
        <p className="stat font-bold" style={{ color: 'var(--color-text-hi)' }}>
          {targets.min}–{targets.max} kcal ·{' '}
          <span style={{ color: 'var(--color-cyan)' }}>{targets.proteinMin}–{targets.proteinMax}g protein</span>
        </p>
        {planDay && <p className="label-tel mt-1">{planDay.dayType.replace('_', ' ').toUpperCase()}</p>}
      </div>

      {/* Calorie progress */}
      {calNum > 0 && (
        <div className="mb-5">
          <div className="flex justify-between label-tel mb-1.5">
            <span>Calories logged</span>
            <span style={{ color: calColor }}>{calNum} / {targets.min}–{targets.max}</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-2)' }}>
            <div
              className="h-full rounded-full progress-fill"
              style={{ width: `${calPct}%`, background: calColor, transition: 'width 0.6s cubic-bezier(0.16,1,0.3,1)' }}
            />
          </div>
        </div>
      )}

      {/* Inputs */}
      <div className="space-y-2.5 mb-5">
        <NumberField label="Calories" value={calories} onChange={setCalories} unit="kcal" placeholder={`${targets.min}–${targets.max}`} />
        <NumberField label="Protein" value={protein} onChange={setProtein} unit="g" placeholder={`${targets.proteinMin}–${targets.proteinMax}g`} accent />
        <NumberField label="Carbs" value={carbs} onChange={setCarbs} unit="g" placeholder="e.g. 280" />
        <NumberField label="Fat" value={fat} onChange={setFat} unit="g" placeholder="e.g. 80" />
        <NumberField label="Water" value={water} onChange={setWater} unit="oz" placeholder="e.g. 80" />
      </div>

      {/* Macro breakdown */}
      {(protein || carbs || fat) && (
        <div className="hud-card p-4 mb-5">
          <p className="label-tel mb-3">Macro Breakdown</p>
          <div className="flex gap-4">
            <MacroBar label="Protein" grams={Number(protein)} color="var(--color-cyan)" />
            <MacroBar label="Carbs" grams={Number(carbs)} color="var(--color-warn)" />
            <MacroBar label="Fat" grams={Number(fat)} color="#a78bfa" />
          </div>
        </div>
      )}

      {/* Notes */}
      <div className="mb-6">
        <p className="label-tel mb-2">Notes</p>
        <textarea value={notes} onChange={e => setNotes(e.target.value)}
          placeholder="Meals, supplements, energy notes..."
          rows={3}
          className="w-full rounded-xl px-4 py-3 text-sm resize-none outline-none"
          style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-hi)', border: '1px solid var(--color-border-hi)' }} />
      </div>

      <button onClick={handleSave} disabled={!calories}
              className="w-full py-4 rounded-xl text-sm font-bold tracking-wide active:scale-95 transition-all glow-cyan"
              style={{ background: 'var(--color-cyan)', color: '#050a14', opacity: !calories ? 0.4 : 1 }}>
        SAVE NUTRITION
      </button>
    </div>
  )
}

function NumberField({ label, value, onChange, unit, placeholder, accent }: {
  label: string; value: string; onChange: (v: string) => void
  unit: string; placeholder: string; accent?: boolean
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl px-4 py-3"
         style={{ background: 'var(--color-surface-2)', border: `1px solid ${accent ? 'rgba(0,212,255,0.3)' : 'var(--color-border)'}` }}>
      <label className="label-tel w-24 shrink-0" style={{ color: accent ? 'var(--color-cyan)' : undefined }}>{label}</label>
      <input type="number" inputMode="numeric" value={value} onChange={e => onChange(e.target.value)}
             placeholder={placeholder}
             className="flex-1 bg-transparent text-sm text-right outline-none"
             style={{ color: 'var(--color-text-hi)' }} />
      <span className="label-tel w-8 text-right">{unit}</span>
    </div>
  )
}

function MacroBar({ label, grams, color }: { label: string; grams: number; color: string }) {
  const cals = label === 'Fat' ? grams * 9 : grams * 4
  return (
    <div className="flex-1 text-center">
      <div className="h-1.5 rounded-full mb-2 progress-fill" style={{ background: color, opacity: Math.min(grams / 200 + 0.2, 1) }} />
      <p className="stat font-bold text-sm" style={{ color: 'var(--color-text-hi)' }}>{grams}g</p>
      <p className="label-tel">{label}</p>
      <p className="label-tel">{cals} cal</p>
    </div>
  )
}

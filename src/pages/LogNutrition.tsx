import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentPlanDay, getNutritionTargets, getTodayDate } from '../lib/planUtils'
import { saveNutritionLog, getNutritionLogByDate } from '../db'

export function LogNutrition() {
  const navigate = useNavigate()
  const today = getTodayDate()
  const planDay = getCurrentPlanDay()
  const targets = planDay ? getNutritionTargets(planDay.dayType) : { min: 2200, max: 2400, protein: 150 }

  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [water, setWater] = useState('')
  const [notes, setNotes] = useState('')
  const [saved, setSaved] = useState(false)
  const [alreadyLogged, setAlreadyLogged] = useState(false)

  useEffect(() => {
    getNutritionLogByDate(today).then(log => {
      if (log) setAlreadyLogged(true)
    })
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
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <div className="text-5xl mb-4">🥗</div>
        <p className="text-white font-bold text-xl">Nutrition Logged!</p>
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

  const calNum = Number(calories)
  const targetMid = (targets.min + targets.max) / 2
  const calPct = calNum > 0 ? Math.min((calNum / targetMid) * 100, 130) : 0
  const calColor = calNum < targets.min ? 'bg-yellow-500' : calNum > targets.max ? 'bg-red-500' : 'bg-green-500'

  return (
    <div className="px-4 pt-6 pb-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="text-white/50 text-2xl leading-none">‹</button>
        <h1 className="text-xl font-bold text-white">Log Nutrition</h1>
      </div>

      {/* Target reminder */}
      <div className="rounded-2xl bg-white/5 border border-white/10 p-4 mb-5">
        <p className="text-white/50 text-xs font-semibold uppercase tracking-wide mb-1">Today's Target</p>
        <p className="text-white font-bold text-lg">{targets.min}–{targets.max} cal · {targets.protein}g protein</p>
        {planDay && <p className="text-white/40 text-xs mt-0.5">Based on: {planDay.dayType.replace('_', ' ')}</p>}
      </div>

      {/* Calorie progress bar */}
      {calNum > 0 && (
        <div className="mb-5">
          <div className="flex justify-between text-xs text-white/50 mb-1">
            <span>Calories logged</span>
            <span>{calNum} / {targets.min}–{targets.max}</span>
          </div>
          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${calColor}`}
              style={{ width: `${calPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Macro inputs */}
      <div className="space-y-3 mb-5">
        <NumberField label="Calories" value={calories} onChange={setCalories} unit="kcal" placeholder={`${targets.min}–${targets.max}`} />
        <NumberField label="Protein" value={protein} onChange={setProtein} unit="g" placeholder={`${targets.protein}g target`} />
        <NumberField label="Carbohydrates" value={carbs} onChange={setCarbs} unit="g" placeholder="e.g. 280" />
        <NumberField label="Fat" value={fat} onChange={setFat} unit="g" placeholder="e.g. 80" />
        <NumberField label="Water" value={water} onChange={setWater} unit="oz" placeholder="e.g. 80" />
      </div>

      {/* Macro breakdown preview */}
      {(protein || carbs || fat) && (
        <div className="rounded-2xl bg-white/5 border border-white/10 p-4 mb-5">
          <p className="text-white/50 text-xs font-semibold uppercase tracking-wide mb-3">Breakdown</p>
          <div className="flex gap-4">
            <MacroBar label="Protein" grams={Number(protein)} color="bg-blue-500" />
            <MacroBar label="Carbs" grams={Number(carbs)} color="bg-orange-500" />
            <MacroBar label="Fat" grams={Number(fat)} color="bg-yellow-500" />
          </div>
        </div>
      )}

      {/* Notes */}
      <div className="mb-6">
        <p className="text-white/50 text-xs font-semibold uppercase tracking-wide mb-2">Notes</p>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Meals, supplements, how you felt energy-wise..."
          rows={3}
          className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm placeholder-white/30 outline-none focus:ring-1 focus:ring-blue-500 resize-none"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={!calories}
        className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl text-base active:scale-95 transition-transform disabled:opacity-40"
      >
        Save Nutrition
      </button>
    </div>
  )
}

function NumberField({ label, value, onChange, unit, placeholder }: {
  label: string
  value: string
  onChange: (v: string) => void
  unit: string
  placeholder: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-4 py-3">
      <label className="text-white/60 text-sm w-28 shrink-0">{label}</label>
      <input
        type="number"
        inputMode="numeric"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent text-white text-sm text-right outline-none placeholder-white/20"
      />
      <span className="text-white/40 text-sm w-8 text-right">{unit}</span>
    </div>
  )
}

function MacroBar({ label, grams, color }: { label: string; grams: number; color: string }) {
  const cals = label === 'Fat' ? grams * 9 : grams * 4
  return (
    <div className="flex-1 text-center">
      <div className={`h-2 rounded-full ${color} mb-1`} style={{ opacity: Math.min(grams / 200, 1) + 0.2 }} />
      <p className="text-white font-semibold text-sm">{grams}g</p>
      <p className="text-white/40 text-xs">{label}</p>
      <p className="text-white/30 text-xs">{cals} cal</p>
    </div>
  )
}

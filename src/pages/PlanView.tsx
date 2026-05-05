import { useState } from 'react'
import { trainingPlan, PHASE_NAMES, PHASE_COLORS, type PlanDay } from '../data/trainingPlan'
import { getAllWeeks, getWeekPlanDays, getDayTypeLabel, formatDate, getTodayDate } from '../lib/planUtils'

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function PlanView() {
  const today = getTodayDate()
  const weeks = getAllWeeks()
  const [expandedWeek, setExpandedWeek] = useState<number | null>(() => {
    const todayEntry = trainingPlan.find(d => d.date === today)
    return todayEntry?.week ?? 1
  })
  const [selectedDay, setSelectedDay] = useState<PlanDay | null>(null)

  return (
    <div className="px-4 pt-6 pb-4 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-white mb-2">20-Week Plan</h1>
      <p className="text-white/40 text-sm mb-5">FallApple Marathon · Sep 12, 2026</p>

      {/* Phase legend */}
      <div className="flex flex-wrap gap-2 mb-5">
        {([1, 2, 3, 4] as const).map(p => (
          <div key={p} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: PHASE_COLORS[p] }} />
            <span className="text-white/60 text-xs">{PHASE_NAMES[p]}</span>
          </div>
        ))}
      </div>

      {/* Week list */}
      <div className="space-y-2">
        {weeks.map(weekNum => {
          const days = getWeekPlanDays(weekNum)
          const firstDay = days[0]
          const isCurrentWeek = days.some(d => d.date === today)
          const isExpanded = expandedWeek === weekNum

          return (
            <div key={weekNum} className={`rounded-2xl border overflow-hidden ${
              isCurrentWeek ? 'border-blue-500/50' : 'border-white/10'
            }`}>
              <button
                onClick={() => setExpandedWeek(isExpanded ? null : weekNum)}
                className="w-full flex items-center gap-3 p-4 text-left"
              >
                <div
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ background: PHASE_COLORS[firstDay?.phase ?? 1] }}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-semibold text-sm">Week {weekNum}</span>
                    {isCurrentWeek && (
                      <span className="text-xs px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full font-medium">
                        Current
                      </span>
                    )}
                    {firstDay?.dayType === 'race' && (
                      <span className="text-xs px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded-full font-medium">
                        Race Week
                      </span>
                    )}
                  </div>
                  <p className="text-white/40 text-xs mt-0.5">
                    {firstDay ? formatDate(firstDay.date).replace(/^\w+, /, '') : ''}
                    {firstDay ? ` · ${PHASE_NAMES[firstDay.phase]}` : ''}
                  </p>
                </div>
                <span className="text-white/30 text-sm">{isExpanded ? '▲' : '▼'}</span>
              </button>

              {isExpanded && (
                <div className="border-t border-white/5">
                  {/* 7-day mini grid */}
                  <div className="grid grid-cols-7 gap-1 p-3">
                    {DAY_LABELS.map((label, idx) => {
                      const day = days.find(d => d.day === idx + 1)
                      const isToday = day?.date === today
                      return (
                        <button
                          key={idx}
                          onClick={() => day && setSelectedDay(day === selectedDay ? null : day)}
                          className={`flex flex-col items-center gap-1 py-2 rounded-xl transition-all ${
                            isToday ? 'bg-blue-500/20 ring-1 ring-blue-500' :
                            selectedDay?.date === day?.date ? 'bg-white/15' :
                            'bg-white/5 active:bg-white/10'
                          }`}
                        >
                          <span className="text-white/50 text-xs">{label}</span>
                          <span className={`text-xs font-bold ${getDayTypeIndicatorColor(day?.dayType)}`}>
                            {getDayTypeEmoji(day?.dayType)}
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  {/* Selected day detail */}
                  {selectedDay && days.some(d => d.date === selectedDay.date) && (
                    <DayDetail day={selectedDay} />
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function DayDetail({ day }: { day: PlanDay }) {
  return (
    <div className="mx-3 mb-3 rounded-xl bg-white/5 p-3.5 border border-white/10">
      <div className="flex items-center gap-2 mb-3">
        <p className="text-white font-semibold text-sm">{formatDate(day.date)}</p>
        {day.cmjTestDay && <span className="text-xs px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded-full">CMJ</span>}
      </div>
      {day.am && (
        <div className="mb-2">
          <span className="text-blue-400 text-xs font-bold">AM · </span>
          <span className="text-white/80 text-sm">{day.am.label}</span>
          {day.am.runDetails?.targetDistance && (
            <span className="text-white/40 text-xs"> · {day.am.runDetails.targetDistance}</span>
          )}
        </div>
      )}
      {day.pm && (
        <div>
          <span className="text-orange-400 text-xs font-bold">PM · </span>
          <span className="text-white/80 text-sm">{day.pm.label}</span>
          {day.pm.runDetails?.targetDistance && (
            <span className="text-white/40 text-xs"> · {day.pm.runDetails.targetDistance}</span>
          )}
        </div>
      )}
      {!day.am && !day.pm && (
        <p className="text-white/40 text-sm">Rest Day</p>
      )}
      <p className="text-white/40 text-xs mt-2 capitalize">{getDayTypeLabel(day.dayType)}</p>
    </div>
  )
}

function getDayTypeEmoji(dayType?: string): string {
  const map: Record<string, string> = {
    long_run: '🏃',
    hard: '🔥',
    strength: '💪',
    easy: '🟢',
    recovery: '💤',
    race: '🏅',
    rest: '·',
  }
  return dayType ? (map[dayType] ?? '·') : '·'
}

function getDayTypeIndicatorColor(dayType?: string): string {
  const map: Record<string, string> = {
    long_run: 'text-orange-400',
    hard: 'text-red-400',
    strength: 'text-blue-400',
    easy: 'text-green-400',
    recovery: 'text-slate-400',
    race: 'text-yellow-400',
    rest: 'text-white/20',
  }
  return dayType ? (map[dayType] ?? 'text-white/20') : 'text-white/20'
}

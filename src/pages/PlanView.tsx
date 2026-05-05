import { useState } from 'react'
import { trainingPlan, PHASE_NAMES, PHASE_COLORS, type PlanDay } from '../data/trainingPlan'
import { getAllWeeks, getWeekPlanDays, getDayTypeLabel, formatDate, getTodayDate } from '../lib/planUtils'

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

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
      <h1 className="text-lg font-bold tracking-widest mb-1" style={{ color: 'var(--color-text-hi)' }}>20-WEEK PLAN</h1>
      <p className="label-tel mb-5">FallApple Marathon · Sep 12, 2026 · Goal: 9:09/mi</p>

      {/* Phase legend */}
      <div className="flex flex-wrap gap-3 mb-5">
        {([1, 2, 3, 4] as const).map(p => (
          <div key={p} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: PHASE_COLORS[p] }} />
            <span className="label-tel">{PHASE_NAMES[p]}</span>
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
            <div key={weekNum}
                 className="rounded-xl overflow-hidden"
                 style={{
                   border: isCurrentWeek
                     ? '1px solid var(--color-cyan)'
                     : '1px solid var(--color-border-hi)',
                   background: 'var(--color-surface)',
                 }}>
              <button onClick={() => setExpandedWeek(isExpanded ? null : weekNum)}
                      className="w-full flex items-center gap-3 p-4 text-left">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: PHASE_COLORS[firstDay?.phase ?? 1] }} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm" style={{ color: 'var(--color-text-hi)' }}>
                      Week {weekNum}
                    </span>
                    {isCurrentWeek && (
                      <span className="label-tel px-2 py-0.5 rounded glow-cyan"
                            style={{ background: 'rgba(0,212,255,0.15)', color: 'var(--color-cyan)', border: '1px solid rgba(0,212,255,0.4)' }}>
                        NOW
                      </span>
                    )}
                  </div>
                  <p className="label-tel mt-0.5">
                    {firstDay ? formatDate(firstDay.date).replace(/^\w+, /, '') : ''} · {firstDay ? PHASE_NAMES[firstDay.phase] : ''}
                  </p>
                </div>
                <span className="text-sm" style={{ color: 'var(--color-text-lo)' }}>{isExpanded ? '▲' : '▼'}</span>
              </button>

              {isExpanded && (
                <div className="border-t" style={{ borderColor: 'var(--color-border)' }}>
                  {/* 7-day grid */}
                  <div className="grid grid-cols-7 gap-1 p-3">
                    {DAY_LABELS.map((label, idx) => {
                      const day = days.find(d => d.day === idx + 1)
                      const isToday = day?.date === today
                      const isSelected = selectedDay?.date === day?.date
                      return (
                        <button
                          key={idx}
                          onClick={() => day && setSelectedDay(day === selectedDay ? null : day)}
                          className="flex flex-col items-center gap-1 py-2 rounded-lg transition-all"
                          style={{
                            background: isToday
                              ? 'rgba(0,212,255,0.15)'
                              : isSelected ? 'var(--color-surface-2)' : 'transparent',
                            border: isToday ? '1px solid rgba(0,212,255,0.5)' : '1px solid transparent',
                          }}
                        >
                          <span className="label-tel">{label}</span>
                          <span className="text-sm">{getDayTypeEmoji(day?.dayType)}</span>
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
    <div className="mx-3 mb-3 rounded-xl p-3.5 accent-bar"
         style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border-hi)' }}>
      <div className="flex items-center gap-2 mb-2">
        <p className="font-semibold text-sm" style={{ color: 'var(--color-text-hi)' }}>{formatDate(day.date)}</p>
        {day.cmjTestDay && (
          <span className="label-tel px-2 py-0.5 rounded" style={{ background: 'rgba(0,255,136,0.15)', color: 'var(--color-mint)' }}>
            CMJ
          </span>
        )}
      </div>
      {day.am && (
        <div className="mb-1.5">
          <span className="label-tel" style={{ color: 'var(--color-cyan)' }}>AM · </span>
          <span className="text-sm" style={{ color: 'var(--color-text-mid)' }}>{day.am.label}</span>
          {day.am.runDetails?.targetDistance && (
            <span className="stat text-xs ml-1" style={{ color: 'var(--color-text-lo)' }}>
              {day.am.runDetails.targetDistance}
            </span>
          )}
        </div>
      )}
      {day.pm && (
        <div>
          <span className="label-tel" style={{ color: 'var(--color-warn)' }}>PM · </span>
          <span className="text-sm" style={{ color: 'var(--color-text-mid)' }}>{day.pm.label}</span>
          {day.pm.runDetails?.targetDistance && (
            <span className="stat text-xs ml-1" style={{ color: 'var(--color-text-lo)' }}>
              {day.pm.runDetails.targetDistance}
            </span>
          )}
        </div>
      )}
      {!day.am && !day.pm && (
        <p className="label-tel">Rest Day</p>
      )}
      <p className="label-tel mt-2">{getDayTypeLabel(day.dayType).toUpperCase()}</p>
    </div>
  )
}

function getDayTypeEmoji(dayType?: string): string {
  const map: Record<string, string> = {
    long_run: '🏃', hard: '🔥', strength: '💪',
    easy: '🟢', recovery: '💤', race: '🏅', rest: '·',
  }
  return dayType ? (map[dayType] ?? '·') : '·'
}

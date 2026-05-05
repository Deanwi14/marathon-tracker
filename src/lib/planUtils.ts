import { trainingPlan, PLAN_START_DATE, NUTRITION_TARGETS, type PlanDay, type DayType } from '../data/trainingPlan'

export function getTodayDate(): string {
  return new Date().toISOString().split('T')[0]
}

export function getPlanDayByDate(date: string): PlanDay | undefined {
  return trainingPlan.find(d => d.date === date)
}

export function getCurrentPlanDay(): PlanDay | undefined {
  return getPlanDayByDate(getTodayDate())
}

export function getWeekAndDay(date: string): { week: number; day: number } | null {
  const start = new Date(PLAN_START_DATE).getTime()
  const target = new Date(date).getTime()
  const diffDays = Math.floor((target - start) / 86400000)
  if (diffDays < 0) return null
  const week = Math.floor(diffDays / 7) + 1
  const day = (diffDays % 7) + 1
  if (week > 20) return null
  return { week, day }
}

export function getNutritionTargets(dayType: DayType) {
  return NUTRITION_TARGETS[dayType]
}

export function getDayTypeLabel(dayType: DayType): string {
  const labels: Record<DayType, string> = {
    long_run: 'Long Run Day',
    hard: 'Hard Day',
    strength: 'Strength Day',
    easy: 'Easy Day',
    recovery: 'Recovery Day',
    race: 'RACE DAY',
    rest: 'Rest Day',
  }
  return labels[dayType]
}

export function getDayTypeBadgeColor(dayType: DayType): string {
  const colors: Record<DayType, string> = {
    long_run: 'bg-orange-500',
    hard: 'bg-red-500',
    strength: 'bg-blue-500',
    easy: 'bg-green-500',
    recovery: 'bg-slate-500',
    race: 'bg-yellow-500',
    rest: 'bg-slate-600',
  }
  return colors[dayType]
}

export function daysUntilRace(): number {
  const today = new Date()
  const race = new Date('2026-09-12')
  return Math.ceil((race.getTime() - today.getTime()) / 86400000)
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
}

export function isPlanStarted(): boolean {
  return getTodayDate() >= PLAN_START_DATE
}

export function isPlanComplete(): boolean {
  return getTodayDate() > '2026-09-12'
}

export function getWeekPlanDays(week: number): PlanDay[] {
  return trainingPlan.filter(d => d.week === week)
}

export function getAllWeeks(): number[] {
  return [...new Set(trainingPlan.map(d => d.week))].sort((a, b) => a - b)
}

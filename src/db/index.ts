import { openDB, type IDBPDatabase } from 'idb'

export interface ExerciseEntry {
  name: string
  completed: boolean
  actualSets?: number
  actualReps?: string
  actualWeight?: string
  actualPace?: string
}

export interface WorkoutLog {
  id?: number
  date: string
  weekNum: number
  dayNum: number
  sessionLabel: string
  sessionType?: 'am' | 'pm'
  exercises: ExerciseEntry[]
  rpe: number
  energyLevel: number
  journal: string
  completedAt: string
}

export interface NutritionLog {
  id?: number
  date: string
  calories: number
  protein: number
  carbs: number
  fat: number
  water: number
  notes: string
}

export interface WeeklyCheckin {
  id?: number
  weekNum: number
  date: string
  weight: number
  waist: number
  cmjHeight?: number
  notes: string
}

type MarathonDB = IDBPDatabase<{
  workout_logs: { key: number; value: WorkoutLog; indexes: { by_date: string } }
  nutrition_logs: { key: number; value: NutritionLog; indexes: { by_date: string } }
  weekly_checkins: { key: number; value: WeeklyCheckin; indexes: { by_week: number } }
}>

let dbPromise: Promise<MarathonDB> | null = null

function getDB(): Promise<MarathonDB> {
  if (!dbPromise) {
    dbPromise = openDB('marathon-tracker', 1, {
      upgrade(db) {
        const workouts = db.createObjectStore('workout_logs', { keyPath: 'id', autoIncrement: true })
        workouts.createIndex('by_date', 'date')

        const nutrition = db.createObjectStore('nutrition_logs', { keyPath: 'id', autoIncrement: true })
        nutrition.createIndex('by_date', 'date')

        const checkins = db.createObjectStore('weekly_checkins', { keyPath: 'id', autoIncrement: true })
        checkins.createIndex('by_week', 'weekNum')
      },
    }) as Promise<MarathonDB>
  }
  return dbPromise
}

// Workout logs
export async function saveWorkoutLog(log: Omit<WorkoutLog, 'id'>): Promise<number> {
  const db = await getDB()
  return db.add('workout_logs', log as WorkoutLog)
}

export async function updateWorkoutLog(id: number, updates: Partial<Omit<WorkoutLog, 'id'>>): Promise<void> {
  const db = await getDB()
  const existing = await db.get('workout_logs', id)
  if (!existing) return
  await db.put('workout_logs', { ...existing, ...updates })
}

export async function getWorkoutLogsByDate(date: string): Promise<WorkoutLog[]> {
  const db = await getDB()
  return db.getAllFromIndex('workout_logs', 'by_date', date)
}

export async function getWorkoutLogByDateAndSession(
  date: string,
  sessionType: 'am' | 'pm'
): Promise<WorkoutLog | undefined> {
  const logs = await getWorkoutLogsByDate(date)
  return logs.find(l => l.sessionType === sessionType)
}

export async function getWorkoutLogByDate(date: string): Promise<WorkoutLog | undefined> {
  const db = await getDB()
  const all = await db.getAllFromIndex('workout_logs', 'by_date', date)
  return all[0]
}

export async function getAllWorkoutLogs(): Promise<WorkoutLog[]> {
  const db = await getDB()
  const all = await db.getAll('workout_logs')
  return all.sort((a, b) => b.date.localeCompare(a.date))
}

// Nutrition logs
export async function saveNutritionLog(log: Omit<NutritionLog, 'id'>): Promise<number> {
  const db = await getDB()
  return db.add('nutrition_logs', log as NutritionLog)
}

export async function getNutritionLogByDate(date: string): Promise<NutritionLog | undefined> {
  const db = await getDB()
  const all = await db.getAllFromIndex('nutrition_logs', 'by_date', date)
  return all[0]
}

export async function getAllNutritionLogs(): Promise<NutritionLog[]> {
  const db = await getDB()
  const all = await db.getAll('nutrition_logs')
  return all.sort((a, b) => b.date.localeCompare(a.date))
}

// Weekly check-ins
export async function saveWeeklyCheckin(checkin: Omit<WeeklyCheckin, 'id'>): Promise<number> {
  const db = await getDB()
  return db.add('weekly_checkins', checkin as WeeklyCheckin)
}

export async function getCheckinByWeek(weekNum: number): Promise<WeeklyCheckin | undefined> {
  const db = await getDB()
  const all = await db.getAllFromIndex('weekly_checkins', 'by_week', weekNum)
  return all[0]
}

export async function getAllCheckins(): Promise<WeeklyCheckin[]> {
  const db = await getDB()
  const all = await db.getAll('weekly_checkins')
  return all.sort((a, b) => b.weekNum - a.weekNum)
}

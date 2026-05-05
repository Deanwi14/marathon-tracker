import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Today } from './pages/Today'
import { LogWorkout } from './pages/LogWorkout'
import { LogNutrition } from './pages/LogNutrition'
import { WeeklyCheckin } from './pages/WeeklyCheckin'
import { History } from './pages/History'
import { PlanView } from './pages/PlanView'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Today />} />
          <Route path="/log-workout" element={<LogWorkout />} />
          <Route path="/log-nutrition" element={<LogNutrition />} />
          <Route path="/weekly-checkin" element={<WeeklyCheckin />} />
          <Route path="/history" element={<History />} />
          <Route path="/plan" element={<PlanView />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}

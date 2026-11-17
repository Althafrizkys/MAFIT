import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout.tsx'
import { HomePage } from '../features/home/HomePage.tsx'
import { NutritionPage } from '../features/nutrition/NutritionPage.tsx'
import { ProfilePage } from '../features/profile/ProfilePage.tsx'
import { ProgressPage } from '../features/progress/ProgressPage.tsx'
import { TrainingPage } from '../features/training/TrainingPage.tsx'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="nutrition" element={<NutritionPage />} />
          <Route path="training" element={<TrainingPage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

export default App

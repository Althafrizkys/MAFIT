import { useLiveQuery } from 'dexie-react-hooks'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout.tsx'
import { db } from '../db/db.ts'
import { HomePage } from '../features/home/HomePage.tsx'
import { AddEntryPage } from '../features/nutrition/AddEntryPage.tsx'
import { CategoriesPage } from '../features/nutrition/CategoriesPage.tsx'
import { CategoryFormPage } from '../features/nutrition/CategoryFormPage.tsx'
import { EditEntryPage } from '../features/nutrition/EditEntryPage.tsx'
import { FoodFormPage } from '../features/nutrition/FoodFormPage.tsx'
import { FoodsPage } from '../features/nutrition/FoodsPage.tsx'
import { NutritionPage } from '../features/nutrition/NutritionPage.tsx'
import { OnboardingPage } from '../features/onboarding/OnboardingPage.tsx'
import { ProfilePage } from '../features/profile/ProfilePage.tsx'
import { ProgressPage } from '../features/progress/ProgressPage.tsx'
import { TargetsPage } from '../features/nutrition/TargetsPage.tsx'
import { TrainingPage } from '../features/training/TrainingPage.tsx'

function App() {
  // undefined = still reading the database; 0 = first launch (no profile yet).
  const profileCount = useLiveQuery(() => db.profile.count())

  if (profileCount === undefined) return null
  if (profileCount === 0) return <OnboardingPage />

  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="nutrition" element={<NutritionPage />} />
          <Route path="nutrition/targets" element={<TargetsPage />} />
          <Route path="nutrition/add" element={<AddEntryPage />} />
          <Route path="nutrition/entries/:entryId" element={<EditEntryPage />} />
          <Route path="nutrition/foods" element={<FoodsPage />} />
          <Route path="nutrition/foods/new" element={<FoodFormPage />} />
          <Route path="nutrition/foods/:foodId" element={<FoodFormPage />} />
          <Route path="nutrition/categories" element={<CategoriesPage />} />
          <Route path="nutrition/categories/new" element={<CategoryFormPage />} />
          <Route path="nutrition/categories/:categoryId" element={<CategoryFormPage />} />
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

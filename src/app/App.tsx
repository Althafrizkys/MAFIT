import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout.tsx'
import { db } from '../db/db.ts'
import { getLanguage, getUnits } from '../db/settings.ts'
import { setLocale } from '../i18n/index.ts'
import { HomePage } from '../features/home/HomePage.tsx'
import { AddEntryPage } from '../features/nutrition/AddEntryPage.tsx'
import { CategoriesPage } from '../features/nutrition/CategoriesPage.tsx'
import { CategoryFormPage } from '../features/nutrition/CategoryFormPage.tsx'
import { EditEntryPage } from '../features/nutrition/EditEntryPage.tsx'
import { FoodFormPage } from '../features/nutrition/FoodFormPage.tsx'
import { FoodsPage } from '../features/nutrition/FoodsPage.tsx'
import { NutritionPage } from '../features/nutrition/NutritionPage.tsx'
import { OnboardingPage } from '../features/onboarding/OnboardingPage.tsx'
import { CreditsPage } from '../features/profile/CreditsPage.tsx'
import { EditProfilePage } from '../features/profile/EditProfilePage.tsx'
import { ProfilePage } from '../features/profile/ProfilePage.tsx'
import {
  EditMeasurementPage,
  LogMeasurementPage,
  MeasurementHistoryPage,
} from '../features/progress/MeasurementPages.tsx'
import {
  AddPhotoPage,
  ComparePhotosPage,
  PhotoListPage,
  PhotoViewPage,
} from '../features/progress/photos/PhotoPages.tsx'
import { GoalFormPage } from '../features/progress/GoalFormPage.tsx'
import { ProgressPage } from '../features/progress/ProgressPage.tsx'
import { EditWeightPage, LogWeightPage } from '../features/progress/WeightFormPages.tsx'
import { TargetsPage } from '../features/nutrition/TargetsPage.tsx'
import { TrainingPage } from '../features/training/TrainingPage.tsx'
import { ExerciseDetailPage } from '../features/training/exercises/ExerciseDetailPage.tsx'
import { ExerciseFormPage } from '../features/training/exercises/ExerciseFormPage.tsx'
import { ExercisesPage } from '../features/training/exercises/ExercisesPage.tsx'
import { HistoryPage } from '../features/training/history/HistoryPage.tsx'
import { SessionDetailPage } from '../features/training/history/SessionDetailPage.tsx'
import { RoutineEditorPage } from '../features/training/routines/RoutineEditorPage.tsx'
import { RoutinesPage } from '../features/training/routines/RoutinesPage.tsx'
import { UnitsContext } from '../lib/unitsContext.ts'
import { SessionPage } from '../features/training/session/SessionPage.tsx'

function App() {
  // undefined = still reading the database; 0 = first launch (no profile yet).
  const profileCount = useLiveQuery(() => db.profile.count())
  // Read before the first screen so nothing flashes in the wrong unit.
  const units = useLiveQuery(getUnits)
  const language = useLiveQuery(getLanguage)

  useEffect(() => {
    if (language) document.documentElement.lang = language
  }, [language])

  if (profileCount === undefined || units === undefined || language === undefined) return null
  // Every t() call during this render uses the chosen language. Changing it re-mounts the
  // screens (key below), so nothing keeps text in the old language (phase-5 decision B).
  setLocale(language)
  if (profileCount === 0) return <OnboardingPage key={language} />

  return (
    <UnitsContext key={language} value={units}>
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
            <Route path="training/session" element={<SessionPage />} />
            <Route path="training/routines" element={<RoutinesPage />} />
            <Route path="training/routines/:routineId" element={<RoutineEditorPage />} />
            <Route path="training/exercises" element={<ExercisesPage />} />
            <Route path="training/exercises/new" element={<ExerciseFormPage />} />
            <Route path="training/exercises/:exerciseId" element={<ExerciseDetailPage />} />
            <Route path="training/exercises/:exerciseId/edit" element={<ExerciseFormPage />} />
            <Route path="training/history" element={<HistoryPage />} />
            <Route path="training/history/:sessionId" element={<SessionDetailPage />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="progress/log" element={<LogWeightPage />} />
            <Route path="progress/goal" element={<GoalFormPage />} />
            <Route path="progress/weights/:logId" element={<EditWeightPage />} />
            <Route path="progress/measurements" element={<MeasurementHistoryPage />} />
            <Route path="progress/photos" element={<PhotoListPage />} />
            <Route path="progress/photos/add" element={<AddPhotoPage />} />
            <Route path="progress/photos/compare" element={<ComparePhotosPage />} />
            <Route path="progress/photos/:photoId" element={<PhotoViewPage />} />
            <Route path="progress/measurements/log" element={<LogMeasurementPage />} />
            <Route path="progress/measurements/:measurementId" element={<EditMeasurementPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="profile/edit" element={<EditProfilePage />} />
            <Route path="profile/credits" element={<CreditsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </UnitsContext>
  )
}

export default App

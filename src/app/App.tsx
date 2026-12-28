import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout.tsx'
import { db } from '../db/db.ts'
import { getLanguage, getUnits } from '../db/settings.ts'
import { setLocale } from '../i18n/index.ts'
import { HomePage } from '../features/home/HomePage.tsx'
import { WelcomePage } from '../features/account/WelcomePage.tsx'
import { NewPasswordPage } from '../features/account/NewPasswordPage.tsx'
import { OnboardingPage } from '../features/onboarding/OnboardingPage.tsx'
import type { EmailLink } from '../lib/authRedirect.ts'
import { UnitsContext } from '../lib/unitsContext.ts'
import { useAccount } from '../lib/useAccount.ts'
import { lazyPage } from './lazyPage.ts'

// Every screen except Home loads on first visit (smaller first download).
const AddEntryPage = lazyPage(() => import('../features/nutrition/AddEntryPage.tsx'), 'AddEntryPage')
const CategoriesPage = lazyPage(() => import('../features/nutrition/CategoriesPage.tsx'), 'CategoriesPage')
const CategoryFormPage = lazyPage(() => import('../features/nutrition/CategoryFormPage.tsx'), 'CategoryFormPage')
const EditEntryPage = lazyPage(() => import('../features/nutrition/EditEntryPage.tsx'), 'EditEntryPage')
const EditTemplatePage = lazyPage(() => import('../features/nutrition/EditTemplatePage.tsx'), 'EditTemplatePage')
const FoodFormPage = lazyPage(() => import('../features/nutrition/FoodFormPage.tsx'), 'FoodFormPage')
const FoodsPage = lazyPage(() => import('../features/nutrition/FoodsPage.tsx'), 'FoodsPage')
const NewTemplatePage = lazyPage(() => import('../features/nutrition/NewTemplatePage.tsx'), 'NewTemplatePage')
const NutritionPage = lazyPage(() => import('../features/nutrition/NutritionPage.tsx'), 'NutritionPage')
const AccountPage = lazyPage(() => import('../features/account/AccountPage.tsx'), 'AccountPage')
const AboutPage = lazyPage(() => import('../features/settings/AboutPage.tsx'), 'AboutPage')
const CreditsPage = lazyPage(() => import('../features/settings/CreditsPage.tsx'), 'CreditsPage')
const HelpPage = lazyPage(() => import('../features/settings/TextPages.tsx'), 'HelpPage')
const NotificationsPage = lazyPage(
  () => import('../features/settings/NotificationsPage.tsx'),
  'NotificationsPage',
)
const PrivacyPage = lazyPage(() => import('../features/settings/TextPages.tsx'), 'PrivacyPage')
const SettingsPage = lazyPage(() => import('../features/settings/SettingsPage.tsx'), 'SettingsPage')
const EditProfilePage = lazyPage(() => import('../features/profile/EditProfilePage.tsx'), 'EditProfilePage')
const ProfilePage = lazyPage(() => import('../features/profile/ProfilePage.tsx'), 'ProfilePage')
const EditMeasurementPage = lazyPage(() => import('../features/progress/MeasurementPages.tsx'), 'EditMeasurementPage')
const LogMeasurementPage = lazyPage(() => import('../features/progress/MeasurementPages.tsx'), 'LogMeasurementPage')
const MeasurementHistoryPage = lazyPage(() => import('../features/progress/MeasurementPages.tsx'), 'MeasurementHistoryPage')
const AddPhotoPage = lazyPage(() => import('../features/progress/photos/PhotoPages.tsx'), 'AddPhotoPage')
const ComparePhotosPage = lazyPage(() => import('../features/progress/photos/PhotoPages.tsx'), 'ComparePhotosPage')
const PhotoListPage = lazyPage(() => import('../features/progress/photos/PhotoPages.tsx'), 'PhotoListPage')
const PhotoViewPage = lazyPage(() => import('../features/progress/photos/PhotoPages.tsx'), 'PhotoViewPage')
const GoalFormPage = lazyPage(() => import('../features/progress/GoalFormPage.tsx'), 'GoalFormPage')
const ProgressPage = lazyPage(() => import('../features/progress/ProgressPage.tsx'), 'ProgressPage')
const EditWeightPage = lazyPage(() => import('../features/progress/WeightFormPages.tsx'), 'EditWeightPage')
const LogWeightPage = lazyPage(() => import('../features/progress/WeightFormPages.tsx'), 'LogWeightPage')
const WeightHistoryPage = lazyPage(() => import('../features/progress/WeightFormPages.tsx'), 'WeightHistoryPage')
const TargetsPage = lazyPage(() => import('../features/nutrition/TargetsPage.tsx'), 'TargetsPage')
const TemplatesPage = lazyPage(() => import('../features/nutrition/TemplatesPage.tsx'), 'TemplatesPage')
const UseTemplatePage = lazyPage(() => import('../features/nutrition/UseTemplatePage.tsx'), 'UseTemplatePage')
const TrainingPage = lazyPage(() => import('../features/training/TrainingPage.tsx'), 'TrainingPage')
const ExerciseDetailPage = lazyPage(() => import('../features/training/exercises/ExerciseDetailPage.tsx'), 'ExerciseDetailPage')
const ExerciseFormPage = lazyPage(() => import('../features/training/exercises/ExerciseFormPage.tsx'), 'ExerciseFormPage')
const ExercisesPage = lazyPage(() => import('../features/training/exercises/ExercisesPage.tsx'), 'ExercisesPage')
const HistoryPage = lazyPage(() => import('../features/training/history/HistoryPage.tsx'), 'HistoryPage')
const SessionDetailPage = lazyPage(() => import('../features/training/history/SessionDetailPage.tsx'), 'SessionDetailPage')
const MuscleWeekPage = lazyPage(() => import('../features/training/muscles/MuscleWeekPage.tsx'), 'MuscleWeekPage')
const PlatesPage = lazyPage(() => import('../features/training/plates/PlatesPage.tsx'), 'PlatesPage')
const RoutineEditorPage = lazyPage(() => import('../features/training/routines/RoutineEditorPage.tsx'), 'RoutineEditorPage')
const RoutinesPage = lazyPage(() => import('../features/training/routines/RoutinesPage.tsx'), 'RoutinesPage')
const SessionPage = lazyPage(() => import('../features/training/session/SessionPage.tsx'), 'SessionPage')
const EditSessionPage = lazyPage(() => import('../features/training/session/SessionPage.tsx'), 'EditSessionPage')

function App({ emailLink }: { emailLink: EmailLink | null }) {
  // undefined = still reading the database; 0 = first launch (no profile yet).
  const profileCount = useLiveQuery(() => db.profile.count())
  // Read before the first screen so nothing flashes in the wrong unit.
  const units = useLiveQuery(getUnits)
  const language = useLiveQuery(getLanguage)
  const { session } = useAccount()

  useEffect(() => {
    if (language) document.documentElement.lang = language
  }, [language])

  // Online backup once a day, when the app is opened or comes back (PRD 13.35).
  useEffect(() => {
    if (session !== 'signedIn') return
    const run = () => {
      if (document.visibilityState !== 'visible') return
      void import('../lib/onlineBackup.ts').then((m) => m.autoBackupIfDue(true))
    }
    run()
    document.addEventListener('visibilitychange', run)
    return () => document.removeEventListener('visibilitychange', run)
  }, [session])

  if (profileCount === undefined || units === undefined || language === undefined) return null
  // Every t() call during this render uses the chosen language. Changing it re-mounts the
  // screens (key below), so nothing keeps text in the old language (phase-5 decision B).
  setLocale(language)
  // A reset link from an email comes before everything else, also in a browser without data.
  if (emailLink) return <NewPasswordPage key={language} emailLink={emailLink} />
  // An account is optional: people who already use the app are not asked, only new ones.
  if (session === 'signedOut' || (session === 'undecided' && profileCount === 0)) return <WelcomePage key={language} />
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
            <Route path="nutrition/templates" element={<TemplatesPage />} />
            <Route path="nutrition/templates/new" element={<NewTemplatePage />} />
            <Route path="nutrition/templates/:templateId" element={<EditTemplatePage />} />
            <Route path="nutrition/templates/:templateId/add" element={<UseTemplatePage />} />
            <Route path="training" element={<TrainingPage />} />
            <Route path="training/session" element={<SessionPage />} />
            <Route path="training/routines" element={<RoutinesPage />} />
            <Route path="training/routines/:routineId" element={<RoutineEditorPage />} />
            <Route path="training/exercises" element={<ExercisesPage />} />
            <Route path="training/exercises/new" element={<ExerciseFormPage />} />
            <Route path="training/exercises/:exerciseId" element={<ExerciseDetailPage />} />
            <Route path="training/exercises/:exerciseId/edit" element={<ExerciseFormPage />} />
            <Route path="training/history" element={<HistoryPage />} />
            <Route path="training/muscles" element={<MuscleWeekPage />} />
            <Route path="training/plates" element={<PlatesPage />} />
            <Route path="training/history/:sessionId" element={<SessionDetailPage />} />
            <Route path="training/history/:sessionId/edit" element={<EditSessionPage />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="progress/log" element={<LogWeightPage />} />
            <Route path="progress/goal" element={<GoalFormPage />} />
            <Route path="progress/weights" element={<WeightHistoryPage />} />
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
            <Route path="profile/settings" element={<SettingsPage />} />
            <Route path="profile/settings/account" element={<AccountPage />} />
            <Route path="profile/settings/notifications" element={<NotificationsPage />} />
            <Route path="profile/settings/about" element={<AboutPage />} />
            <Route path="profile/settings/privacy" element={<PrivacyPage />} />
            <Route path="profile/settings/help" element={<HelpPage />} />
            <Route path="profile/settings/credits" element={<CreditsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </UnitsContext>
  )
}

export default App

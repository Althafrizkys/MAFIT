// Database record types, schema v1 (docs/db-schema-v1-proposal.md).
import type { Equipment, ExerciseType, MuscleGroup } from '../domain/exercises.ts'
import type { ActivityLevel, Sex } from '../domain/nutrition.ts'
import type { RestTimer } from '../domain/restTimer.ts'
import type { ScheduleMode } from '../domain/schedule.ts'

export type FitnessGoal = 'cutting' | 'maintenance' | 'bulking' | 'custom'

export type Profile = {
  id: 'me'
  name: string
  sex: Sex
  /** 'YYYY-MM-DD' */
  dateOfBirth: string
  heightCm: number
  activityLevel: ActivityLevel
  fitnessGoal: FitnessGoal
  /** Square JPEG (schema v8). null = none, the initial is shown. */
  photo: ArrayBuffer | null
  createdAt: number
  updatedAt: number
}

export type BodyWeightLog = {
  id: string
  /** Local calendar date 'YYYY-MM-DD'. One log per date (unique index). */
  date: string
  /** Always kg, never rounded. */
  weightKg: number
  createdAt: number
  updatedAt: number
}

export type Setting = {
  key: string
  value: string
}

// ---- Schema v2: Nutrition (docs/phase-1-plan.md, section 3) ----

/** Nutrition values for ONE serving of a food. */
export type ServingNutrition = {
  servingSize: number
  servingUnit: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export type Food = ServingNutrition & {
  id: string
  name: string
  createdAt: number
  updatedAt: number
  /** Soft delete: entries keep referring to it. null = active. */
  deletedAt: number | null
}

export type MealCategory = {
  id: string
  name: string
  order: number
  /** Optional 'HH:MM'. */
  time: string | null
  createdAt: number
  updatedAt: number
  deletedAt: number | null
}

export type FoodEntry = {
  id: string
  /** Local calendar date 'YYYY-MM-DD'. */
  date: string
  categoryId: string
  foodId: string
  /** Number of servings, may be a decimal (1.5). */
  servings: number
  /** Copy of the food at logging time: later edits never change history. */
  snapshot: ServingNutrition & { foodName: string }
  createdAt: number
  updatedAt: number
}

/** One food in a meal template (schema v7). */
export type MealTemplateItem = {
  /** Row id: the same food may appear twice. */
  id: string
  foodId: string
  /** Servings of `snapshot`, like a food entry. */
  servings: number
  /** Copy of the food when the template was saved; used when the food no longer exists. */
  snapshot: FoodEntry['snapshot']
}

/** A meal the user logs often (schema v7, docs/meal-templates-plan.md). */
export type MealTemplate = {
  id: string
  name: string
  items: MealTemplateItem[]
  createdAt: number
  updatedAt: number
}

export type NutritionTarget = {
  id: string
  /** Applies from this date until the next target. Unique. */
  effectiveDate: string
  goal: FitnessGoal
  calorieTarget: number
  proteinGrams: number
  fatGrams: number
  createdAt: number
}

// ---- Schema v3: Workout (docs/phase-2-plan.md, section 3) ----

export type Exercise = {
  id: string
  name: string
  muscleGroup: MuscleGroup
  equipment: Equipment
  type: ExerciseType
  /**
   * Own exercises: the secondary muscles the user picked (schema v9), never the main group.
   * Built-in exercises keep this empty and use the list in their guide.
   */
  secondaryMuscles: MuscleGroup[]
  /** Stable key of a built-in exercise; null for the user's own exercises. */
  builtInKey: string | null
  createdAt: number
  updatedAt: number
  /** Own exercise: deleted. Built-in: hidden. null = visible. */
  deletedAt: number | null
}

export type RoutineExercise = {
  /** Row id: the same exercise may appear twice in one day. */
  id: string
  exerciseId: string
  targetSets: number
  targetReps: number
  targetWeightKg: number | null
  restSeconds: number
  /** Timed: seconds per set. Cardio: total seconds (schema v6). null = none. */
  targetDurationSeconds: number | null
  /** Cardio only, metres (shown as km). null = none. */
  targetDistanceM: number | null
  /** Neighbours with the same id are a superset (schema v8). null = on its own. */
  supersetId: string | null
}

export type RoutineDay = {
  id: string
  name: string
  isRest: boolean
  exercises: RoutineExercise[]
}

export type Routine = {
  id: string
  name: string
  scheduleMode: ScheduleMode
  isActive: boolean
  days: RoutineDay[]
  /** Weekly mode: Monday..Sunday (7 items) to a day id, or null for rest. */
  weekdays: (string | null)[]
  /** Rotation mode: index in `days` of the next day to train. */
  nextDayIndex: number
  createdAt: number
  updatedAt: number
  deletedAt: number | null
}

export type SessionSet = {
  id: string
  /** kg. Bodyweight exercises: the extra load only (null = none). */
  weightKg: number | null
  reps: number | null
  done: boolean
  isWarmup: boolean
  /** Lighter follow-up without rest (schema v8). Belongs to the working set above it. */
  isDrop: boolean
  rir: number | null
  rpe: number | null
  notes: string
  /** Timed and cardio (schema v6): seconds. null for weighted and bodyweight sets. */
  durationSeconds: number | null
  /** Cardio only (schema v6): metres, shown as km. null = not filled in. */
  distanceM: number | null
}

export type SessionExercise = {
  id: string
  exerciseId: string
  /** Copied when added: later edits to the exercise or routine never change history. */
  name: string
  type: ExerciseType
  restSeconds: number
  targetSets: number | null
  targetReps: number | null
  targetWeightKg: number | null
  /** Copied from the routine row (schema v6). */
  targetDurationSeconds: number | null
  targetDistanceM: number | null
  /** Copied from the routine row (schema v8); see RoutineExercise. */
  supersetId: string | null
  sets: SessionSet[]
}

export type WorkoutSession = {
  id: string
  routineId: string | null
  dayId: string | null
  /** Copied names, so history reads the same after renaming or deleting. */
  title: string
  routineName: string | null
  /** Local calendar date of the start, 'YYYY-MM-DD'. */
  date: string
  startedAt: number
  endedAt: number | null
  status: 'active' | 'finished'
  /** Derived from `exercises` on every save; multi-entry index for "last time". */
  exerciseIds: string[]
  exercises: SessionExercise[]
  restTimer: RestTimer | null
  createdAt: number
  updatedAt: number
}

// ---- Schema v4: Progress (docs/phase-4-plan.md, section 3) ----

/** Body fat and circumferences for one date. Empty fields are null ("not filled in", never 0). */
export type BodyMeasurement = {
  id: string
  /** Local calendar date 'YYYY-MM-DD'. One record per date (unique index). */
  date: string
  bodyFatPercent: number | null
  /** Circumferences, always cm, never rounded. */
  waistCm: number | null
  chestCm: number | null
  armCm: number | null
  thighCm: number | null
  createdAt: number
  updatedAt: number
}

// ---- Schema v5: Phase 5 (docs/phase-5-plan.md, section 3) ----

export type PhotoLabel = 'front' | 'side' | 'back'

/**
 * A private progress photo (PRD 8.3), never in the device gallery. Images are stored as
 * compressed JPEG bytes (ArrayBuffer, which every browser's IndexedDB stores reliably).
 */
export type ProgressPhoto = {
  id: string
  /** Local calendar date 'YYYY-MM-DD'. Several photos per date are allowed. */
  date: string
  label: PhotoLabel | null
  /** JPEG, longest side at most 1600 px. */
  image: ArrayBuffer
  /** JPEG, longest side at most 320 px, for lists. */
  thumbnail: ArrayBuffer
  width: number
  height: number
  createdAt: number
}

/** Target weight in force from `effectiveDate` (PRD 8.6; phase-5 Q6). History is kept. */
export type WeightGoal = {
  id: string
  effectiveDate: string
  targetWeightKg: number
  /** Latest logged weight when the goal was saved. */
  startWeightKg: number
  createdAt: number
}

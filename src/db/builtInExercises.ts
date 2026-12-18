// Built-in exercise library (docs/phase-2-plan.md decision #2): common exercise names
// with their main muscle group and equipment. No guides or illustrations (licensing).
// `key` is permanent: it links the stored record to this list. Never change or reuse a key.
import type { Equipment, ExerciseType, MuscleGroup } from '../domain/exercises.ts'

export type BuiltInExercise = {
  key: string
  name: string
  muscleGroup: MuscleGroup
  equipment: Equipment
  type: ExerciseType
}

type Row = [key: string, name: string, muscleGroup: MuscleGroup, equipment: Equipment, type?: ExerciseType]

const ROWS: Row[] = [
  // Chest
  ['bench-press', 'Bench Press', 'chest', 'barbell'],
  ['incline-bench-press', 'Incline Bench Press', 'chest', 'barbell'],
  ['decline-bench-press', 'Decline Bench Press', 'chest', 'barbell'],
  ['dumbbell-bench-press', 'Dumbbell Bench Press', 'chest', 'dumbbell'],
  ['incline-dumbbell-press', 'Incline Dumbbell Press', 'chest', 'dumbbell'],
  ['dumbbell-fly', 'Dumbbell Fly', 'chest', 'dumbbell'],
  ['cable-crossover', 'Cable Crossover', 'chest', 'cable'],
  ['machine-chest-press', 'Machine Chest Press', 'chest', 'machine'],
  ['pec-deck', 'Pec Deck', 'chest', 'machine'],
  ['push-up', 'Push-Up', 'chest', 'bodyweight', 'bodyweight'],
  // Back
  ['deadlift', 'Deadlift', 'back', 'barbell'],
  ['barbell-row', 'Barbell Row', 'back', 'barbell'],
  ['one-arm-dumbbell-row', 'One-Arm Dumbbell Row', 'back', 'dumbbell'],
  ['t-bar-row', 'T-Bar Row', 'back', 'barbell'],
  ['pull-up', 'Pull-Up', 'back', 'bodyweight', 'bodyweight'],
  ['chin-up', 'Chin-Up', 'back', 'bodyweight', 'bodyweight'],
  ['lat-pulldown', 'Lat Pulldown', 'back', 'cable'],
  ['seated-cable-row', 'Seated Cable Row', 'back', 'cable'],
  ['machine-row', 'Machine Row', 'back', 'machine'],
  ['straight-arm-pulldown', 'Straight-Arm Pulldown', 'back', 'cable'],
  ['back-extension', 'Back Extension', 'back', 'other', 'bodyweight'],
  ['barbell-shrug', 'Barbell Shrug', 'back', 'barbell'],
  // Shoulders
  ['overhead-press', 'Overhead Press', 'shoulders', 'barbell'],
  ['dumbbell-shoulder-press', 'Dumbbell Shoulder Press', 'shoulders', 'dumbbell'],
  ['machine-shoulder-press', 'Machine Shoulder Press', 'shoulders', 'machine'],
  ['arnold-press', 'Arnold Press', 'shoulders', 'dumbbell'],
  ['lateral-raise', 'Lateral Raise', 'shoulders', 'dumbbell'],
  ['cable-lateral-raise', 'Cable Lateral Raise', 'shoulders', 'cable'],
  ['front-raise', 'Front Raise', 'shoulders', 'dumbbell'],
  ['rear-delt-fly', 'Rear Delt Fly', 'shoulders', 'dumbbell'],
  ['face-pull', 'Face Pull', 'shoulders', 'cable'],
  ['upright-row', 'Upright Row', 'shoulders', 'barbell'],
  // Biceps
  ['barbell-curl', 'Barbell Curl', 'biceps', 'barbell'],
  ['dumbbell-curl', 'Dumbbell Curl', 'biceps', 'dumbbell'],
  ['hammer-curl', 'Hammer Curl', 'biceps', 'dumbbell'],
  ['incline-dumbbell-curl', 'Incline Dumbbell Curl', 'biceps', 'dumbbell'],
  ['preacher-curl', 'Preacher Curl', 'biceps', 'barbell'],
  ['cable-curl', 'Cable Curl', 'biceps', 'cable'],
  // Triceps
  ['triceps-pushdown', 'Triceps Pushdown', 'triceps', 'cable'],
  ['overhead-triceps-extension', 'Overhead Triceps Extension', 'triceps', 'dumbbell'],
  ['skull-crusher', 'Skull Crusher', 'triceps', 'barbell'],
  ['close-grip-bench-press', 'Close-Grip Bench Press', 'triceps', 'barbell'],
  ['triceps-kickback', 'Triceps Kickback', 'triceps', 'dumbbell'],
  ['dip', 'Dip', 'triceps', 'bodyweight', 'bodyweight'],
  // Forearms
  ['wrist-curl', 'Wrist Curl', 'forearms', 'dumbbell'],
  // Legs
  ['back-squat', 'Back Squat', 'quads', 'barbell'],
  ['front-squat', 'Front Squat', 'quads', 'barbell'],
  ['goblet-squat', 'Goblet Squat', 'quads', 'dumbbell'],
  ['leg-press', 'Leg Press', 'quads', 'machine'],
  ['hack-squat', 'Hack Squat', 'quads', 'machine'],
  ['leg-extension', 'Leg Extension', 'quads', 'machine'],
  ['bulgarian-split-squat', 'Bulgarian Split Squat', 'quads', 'dumbbell'],
  ['walking-lunge', 'Walking Lunge', 'quads', 'dumbbell'],
  ['bodyweight-squat', 'Bodyweight Squat', 'quads', 'bodyweight', 'bodyweight'],
  ['romanian-deadlift', 'Romanian Deadlift', 'hamstrings', 'barbell'],
  ['lying-leg-curl', 'Lying Leg Curl', 'hamstrings', 'machine'],
  ['seated-leg-curl', 'Seated Leg Curl', 'hamstrings', 'machine'],
  ['hip-thrust', 'Hip Thrust', 'glutes', 'barbell'],
  ['glute-bridge', 'Glute Bridge', 'glutes', 'bodyweight', 'bodyweight'],
  ['standing-calf-raise', 'Standing Calf Raise', 'calves', 'machine'],
  ['seated-calf-raise', 'Seated Calf Raise', 'calves', 'machine'],
  // Core
  ['crunch', 'Crunch', 'core', 'bodyweight', 'bodyweight'],
  ['hanging-leg-raise', 'Hanging Leg Raise', 'core', 'bodyweight', 'bodyweight'],
  ['cable-crunch', 'Cable Crunch', 'core', 'cable'],
  ['ab-wheel-rollout', 'Ab Wheel Rollout', 'core', 'other', 'bodyweight'],
  ['russian-twist', 'Russian Twist', 'core', 'bodyweight', 'bodyweight'],
  // Full body
  ['kettlebell-swing', 'Kettlebell Swing', 'fullBody', 'kettlebell'],
  ['power-clean', 'Power Clean', 'fullBody', 'barbell'],
  // Timed (docs/exercise-types-plan.md, 2.4): seconds per set.
  ['plank', 'Plank', 'core', 'bodyweight', 'timed'],
  ['side-plank', 'Side Plank', 'core', 'bodyweight', 'timed'],
  ['hollow-body-hold', 'Hollow Body Hold', 'core', 'bodyweight', 'timed'],
  ['dead-hang', 'Dead Hang', 'forearms', 'bodyweight', 'timed'],
  ['wall-sit', 'Wall Sit', 'quads', 'bodyweight', 'timed'],
  // Cardio: minutes and an optional distance.
  ['running', 'Running', 'cardio', 'bodyweight', 'cardio'],
  ['treadmill-run', 'Treadmill Run', 'cardio', 'machine', 'cardio'],
  ['walking', 'Walking', 'cardio', 'bodyweight', 'cardio'],
  ['cycling', 'Cycling', 'cardio', 'other', 'cardio'],
  ['stationary-bike', 'Stationary Bike', 'cardio', 'machine', 'cardio'],
  ['rowing-machine', 'Rowing Machine', 'cardio', 'machine', 'cardio'],
  ['elliptical', 'Elliptical', 'cardio', 'machine', 'cardio'],
  ['stair-climber', 'Stair Climber', 'cardio', 'machine', 'cardio'],
  ['jump-rope', 'Jump Rope', 'cardio', 'other', 'cardio'],
]

export const BUILT_IN_EXERCISES: readonly BuiltInExercise[] = ROWS.map(
  ([key, name, muscleGroup, equipment, type = 'weighted']) => ({ key, name, muscleGroup, equipment, type }),
)

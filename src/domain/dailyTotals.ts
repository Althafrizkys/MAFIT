// Daily nutrition totals (PRD 5.5). Pure functions.

export type NutritionTotals = { calories: number; protein: number; carbs: number; fat: number }

export const ZERO_TOTALS: NutritionTotals = { calories: 0, protein: 0, carbs: 0, fat: 0 }

type LoggedEntry = {
  servings: number
  snapshot: { calories: number; protein: number; carbs: number; fat: number }
}

/** Nutrition of one entry = per-serving snapshot × number of servings. */
export function entryTotals(entry: LoggedEntry): NutritionTotals {
  const { servings, snapshot } = entry
  return {
    calories: snapshot.calories * servings,
    protein: snapshot.protein * servings,
    carbs: snapshot.carbs * servings,
    fat: snapshot.fat * servings,
  }
}

export function sumTotals(entries: readonly LoggedEntry[]): NutritionTotals {
  return entries.reduce<NutritionTotals>((sum, entry) => {
    const t = entryTotals(entry)
    return {
      calories: sum.calories + t.calories,
      protein: sum.protein + t.protein,
      carbs: sum.carbs + t.carbs,
      fat: sum.fat + t.fat,
    }
  }, ZERO_TOTALS)
}

export type DayCalories = { date: string; calories: number | null }

/**
 * Calories per date for the given dates, in that order. A date without entries is
 * null ("nothing logged"), not 0 (docs/phase-4-plan.md, decision J).
 */
export function caloriesPerDay(
  entries: readonly (LoggedEntry & { date: string })[],
  dates: readonly string[],
): DayCalories[] {
  const byDate = new Map<string, number>()
  for (const entry of entries) {
    byDate.set(entry.date, (byDate.get(entry.date) ?? 0) + entryTotals(entry).calories)
  }
  return dates.map((date) => ({ date, calories: byDate.get(date) ?? null }))
}

/** Average over the days that have entries; null when none do. */
export function averageLoggedCalories(days: readonly DayCalories[]): number | null {
  const logged = days.filter((d): d is { date: string; calories: number } => d.calories !== null)
  return logged.length === 0 ? null : logged.reduce((sum, d) => sum + d.calories, 0) / logged.length
}

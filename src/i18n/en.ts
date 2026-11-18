// English UI text. Every user-facing string lives here (PRD section 1.5).
// To add a language, create a file exporting an object typed as `Messages`
// (e.g. `export const id: Messages = { ... }`) so missing keys fail the build.
export const en = {
  nav: {
    home: 'Home',
    nutrition: 'Nutrition',
    training: 'Training',
    progress: 'Progress',
    profile: 'Profile',
    main: 'Main',
  },
  theme: {
    label: 'Theme',
    dark: 'Dark',
    light: 'Light',
    system: 'System',
  },
  home: {
    title: 'Home',
    emptyTitle: 'Your dashboard will appear here',
    emptyDescription: "Calories, today's workout and your latest weight arrive in Phase 3.",
  },
  nutrition: {
    title: 'Nutrition',
    emptyTitle: 'Nothing logged yet',
    emptyDescription: 'Food tracking and the food database arrive in Phase 1.',
  },
  training: {
    title: 'Training',
    emptyTitle: 'No workouts yet',
    emptyDescription: 'Routines, workout sessions and the exercise library arrive in Phase 2.',
  },
  progress: {
    title: 'Progress',
    emptyTitle: 'No measurements yet',
    emptyDescription: 'Body weight logging arrives in Phase 3, analytics in Phase 4.',
  },
  profile: {
    title: 'Profile',
  },
}

export type Messages = typeof en

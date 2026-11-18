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
    summary: 'Your numbers',
    age: 'Age',
    years: 'years',
    weight: 'Weight',
    height: 'Height',
    bmi: 'BMI',
    tdee: 'Estimated maintenance',
    tdeeNote: 'An estimate of the calories you burn per day. Goal targets arrive in Phase 1.',
    kcalPerDay: 'kcal/day',
  },
  onboarding: {
    title: 'Welcome to MAFIT',
    intro: 'A few details to calculate your numbers. Everything stays on this device.',
    name: 'Name',
    sex: 'Sex',
    male: 'Male',
    female: 'Female',
    dateOfBirth: 'Date of birth',
    height: 'Height (cm)',
    weight: 'Weight (kg)',
    activityLevel: 'Activity level',
    chooseActivity: 'Choose one',
    goal: 'Goal',
    submit: 'Get started',
    saving: 'Saving…',
    saveFailed: 'Could not save. Please try again.',
    error: {
      name: 'Enter your name.',
      sex: 'Choose one.',
      dateOfBirth: 'Enter a valid date of birth.',
      dateOfBirthRange: 'Age must be between 13 and 100.',
      height: 'Enter a height between 100 and 250 cm.',
      weight: 'Enter a weight between 20 and 400 kg.',
      activityLevel: 'Choose your activity level.',
      fitnessGoal: 'Choose a goal.',
    },
  },
  activity: {
    sedentary: 'Sedentary (little or no exercise)',
    lightlyActive: 'Lightly active (1-3 days/week)',
    moderatelyActive: 'Moderately active (3-5 days/week)',
    veryActive: 'Very active (6-7 days/week)',
    extraActive: 'Extra active (hard training or physical job)',
  },
  goal: {
    cutting: 'Cutting',
    maintenance: 'Maintenance',
    bulking: 'Bulking',
    custom: 'Custom',
  },
}

export type Messages = typeof en

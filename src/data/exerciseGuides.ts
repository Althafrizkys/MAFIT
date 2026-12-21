// Exercise guides for built-in exercises (PRD 7.1, 7.3; docs/phase-5-plan.md, I1–I5).
//
// Illustrations and text are adapted from Everkinetic (Greg Priday),
// https://github.com/everkinetic/data, licensed CC BY-SA 4.0
// (https://creativecommons.org/licenses/by-sa/4.0/). Changes: illustration background
// removed and recoloured, text edited (typos, unclear or wrong steps, inches to cm,
// "Note" lines moved to tips) and translated to Indonesian. This file and the files in
// public/guides are shared under the same license. Credits: Settings › Credits.
//
// The 30 built-in exercises Everkinetic has no guide for are in ./mafitGuides.ts (PRD 13.18, 13.21).
//
// Keyed by the built-in exercise key (src/db/builtInExercises.ts). Own exercises have no guide.
import type { MuscleGroup } from '../domain/exercises.ts'
import type { Locale, MessageKey } from '../i18n/index.ts'
import { EVERKINETIC_ASPECT, everkineticImages } from './guideImages.ts'
import { MAFIT_GUIDES } from './mafitGuides.ts'

export type GuideText = Record<Locale, string>

export type ExerciseGuide = {
  /** The two positions in public/guides (start first), or null for a guide with text only. */
  images: readonly [string, string] | null
  /** Who drew the illustrations, for the attribution line; null without illustrations. */
  imageCredit: 'everkinetic' | 'wger' | 'ai' | null
  /** Width / height of the illustrations, so the player frame fits them. */
  imageAspect: number
  /** Everkinetic text is adapted from their data; MAFIT text was written for the app. */
  textCredit: 'everkinetic' | 'mafit'
  /** Title of the exercise the illustration shows, at its source. Empty without illustrations. */
  sourceTitle: string
  /** True when the illustration shows a variant (other grip, position or equipment). */
  variant: boolean
  secondaryMuscles: MuscleGroup[]
  steps: GuideText[]
  tips: GuideText[]
}

const s = (en: string, id: string): GuideText => ({ en, id })

type Entry = [
  everkineticId: string,
  sourceTitle: string,
  secondaryMuscles: MuscleGroup[],
  steps: GuideText[],
  tips?: GuideText[],
  variant?: boolean,
]

// Repeated steps.
const BAR_START = s(
  'Raise the bar above your body and move it over the middle of your chest. This is the starting position.',
  'Angkat barbel ke atas badan dan posisikan di atas bagian tengah dada. Ini posisi awal.',
)
const BAR_TOUCH = s('Lower the bar until it just touches your chest.', 'Turunkan barbel sampai menyentuh dada.')
const BAR_UP = s(
  'Press the bar back up until your arms are fully extended.',
  'Dorong barbel kembali ke atas sampai lengan lurus.',
)
const STAND_CURL = s(
  'Stand with your feet shoulder width apart, knees slightly bent and abs drawn in.',
  'Berdiri dengan kaki selebar bahu, lutut sedikit ditekuk, dan perut dikencangkan.',
)
const PAUSE_RETURN = s(
  'Pause for a moment, then return to the starting position with control.',
  'Tahan sebentar, lalu kembali ke posisi awal dengan terkontrol.',
)
const NO_SWING = s(
  'Do not swing your hips or back during this exercise.',
  'Jangan mengayunkan pinggul atau punggung selama gerakan ini.',
)
const SQUAT_DOWN = s(
  'Draw your abs in and descend slowly by bending at the knees and hips, as if sitting down.',
  'Kencangkan perut, lalu turun perlahan dengan menekuk lutut dan pinggul, seperti hendak duduk.',
)
const SQUAT_DEPTH = s(
  'Go as low as you can control without your weight shifting onto your toes.',
  'Turun sedalam yang masih bisa kamu kendalikan tanpa berat badan bergeser ke ujung jari kaki.',
)
const SQUAT_UP = s(
  'Pause at the bottom, then slowly stand back up to the starting position.',
  'Tahan sebentar di bawah, lalu perlahan berdiri kembali ke posisi awal.',
)
const PRACTICE_UNLOADED = s(
  'Practise the movement without weight first until it feels comfortable.',
  'Latih gerakannya tanpa beban dulu sampai terasa nyaman.',
)

const ENTRIES: Record<string, Entry> = {
  // ---- Chest ----
  'bench-press': [
    '0042',
    'Bench Press',
    ['triceps'],
    [
      s(
        'Lie on a flat bench with your feet flat on the floor and your back flat on the bench.',
        'Berbaring di bench datar dengan telapak kaki menapak di lantai dan punggung menempel di bench.',
      ),
      s('Grasp the bar a little wider than shoulder width.', 'Pegang barbel sedikit lebih lebar dari bahu.'),
      BAR_START,
      BAR_TOUCH,
      BAR_UP,
    ],
  ],
  'incline-bench-press': [
    '0043',
    'Incline Bench Press',
    ['triceps'],
    [
      s(
        'Lie on a bench set at a 45 degree incline, with your feet shoulder width apart.',
        'Berbaring di bench miring 45 derajat dengan kaki selebar bahu.',
      ),
      s('Grasp the bar a little wider than shoulder width.', 'Pegang barbel sedikit lebih lebar dari bahu.'),
      BAR_START,
      BAR_TOUCH,
      BAR_UP,
    ],
    [
      s(
        'Do not bounce the bar off your chest; keep the motion controlled.',
        'Jangan memantulkan barbel dari dada; jaga gerakan tetap terkontrol.',
      ),
    ],
  ],
  'decline-bench-press': [
    '0051',
    'Decline Barbell Bench Press',
    ['triceps', 'shoulders'],
    [
      s('Lie on a decline bench with your head lower than your feet.', 'Berbaring di bench decline dengan kepala lebih rendah dari kaki.'),
      s(
        'Grasp the bar about 8–15 cm (3–6 in) wider than your shoulders on each side.',
        'Pegang barbel sekitar 8–15 cm lebih lebar dari bahu di tiap sisi.',
      ),
      s('Raise the bar above your chest, keeping your elbows close in.', 'Angkat barbel ke atas dada dengan siku tetap dekat ke badan.'),
      s('Slowly lower the bar straight to your lower chest.', 'Turunkan barbel perlahan lurus ke dada bagian bawah.'),
      s('Press the bar back up to the starting position.', 'Dorong barbel kembali ke posisi awal.'),
    ],
  ],
  'dumbbell-bench-press': [
    '0055',
    'Bench Press Dumbbell',
    ['shoulders', 'triceps'],
    [
      s(
        'Hold a dumbbell in each hand and lie on a flat bench with your feet firmly on the ground.',
        'Pegang dumbel di tiap tangan dan berbaring di bench datar dengan kaki menapak mantap di lantai.',
      ),
      s(
        'Press the dumbbells up over your chest until your arms are fully extended, palms facing forward. This is the starting position.',
        'Dorong dumbel ke atas dada sampai lengan lurus, telapak tangan menghadap ke depan. Ini posisi awal.',
      ),
      s(
        'Bend your elbows and slowly lower the dumbbells beside your chest, as low as is comfortable.',
        'Tekuk siku dan turunkan dumbel perlahan ke samping dada, serendah yang masih nyaman.',
      ),
      s('Press back up to the starting position with control.', 'Dorong kembali ke posisi awal dengan terkontrol.'),
    ],
  ],
  'incline-dumbbell-press': [
    '0080',
    'Incline Dumbbell Press',
    ['triceps', 'shoulders'],
    [
      s('Set an incline bench at a 45 degree angle.', 'Atur bench miring 45 derajat.'),
      s(
        'Start with the dumbbells at shoulder height, arms wide and elbows pointing down.',
        'Mulai dengan dumbel setinggi bahu, lengan terbuka lebar, dan siku mengarah ke bawah.',
      ),
      s(
        'Press the dumbbells up over your chest, bringing them closer together at the top.',
        'Dorong dumbel ke atas dada sambil mendekatkan keduanya di atas.',
      ),
      s('Slowly lower the dumbbells to the starting position.', 'Turunkan dumbel perlahan ke posisi awal.'),
    ],
  ],
  'dumbbell-fly': [
    '0056',
    'Dumbbell Flys',
    ['shoulders', 'triceps'],
    [
      s(
        'Lie on a flat bench with a dumbbell in each hand and your feet firmly on the ground.',
        'Berbaring di bench datar dengan dumbel di tiap tangan dan kaki menapak mantap di lantai.',
      ),
      s(
        'Lift the dumbbells over your chest with a slight bend in your elbows. This is the starting position.',
        'Angkat dumbel ke atas dada dengan siku sedikit ditekuk. Ini posisi awal.',
      ),
      s(
        'Keeping that slight bend, lower the dumbbells out to the sides in a wide arc.',
        'Dengan siku tetap sedikit ditekuk, turunkan dumbel ke samping membentuk busur lebar.',
      ),
      s(
        'Bring the dumbbells back over your chest along the same arc.',
        'Bawa dumbel kembali ke atas dada melalui busur yang sama.',
      ),
    ],
    [
      s(
        'Keep your back and hips on the bench throughout the exercise.',
        'Jaga punggung dan pinggul tetap menempel di bench selama gerakan.',
      ),
    ],
  ],
  'cable-crossover': [
    '0048',
    'Cable Crossover',
    ['shoulders'],
    [
      s('Set both pulleys at shoulder height.', 'Atur kedua pulley setinggi bahu.'),
      s(
        'Hold a handle in each hand and stand about 30 cm in front of the machine, one foot slightly ahead of the other.',
        'Pegang handle di tiap tangan dan berdiri sekitar 30 cm di depan mesin, satu kaki sedikit di depan kaki lainnya.',
      ),
      s(
        'With a slight bend in your elbows, bring your hands together in front of your chest on a downward angle.',
        'Dengan siku sedikit ditekuk, satukan kedua tangan di depan dada dengan arah agak ke bawah.',
      ),
      s('Hold for a moment when your hands meet.', 'Tahan sebentar saat kedua tangan bertemu.'),
      s('Return slowly to the starting position.', 'Kembali perlahan ke posisi awal.'),
    ],
  ],
  'machine-chest-press': [
    '0066',
    'Machine Bench Press',
    ['triceps', 'shoulders'],
    [
      s(
        'Adjust the seat so the handles are at chest height.',
        'Atur kursi sehingga pegangan berada setinggi dada.',
      ),
      s('Hold the handles and place your feet on the foot rest.', 'Pegang pegangannya dan letakkan kaki di pijakan.'),
      s('Press forward until your arms are extended, in a steady motion.', 'Dorong ke depan sampai lengan lurus dengan gerakan stabil.'),
      s('Pause for a moment, then return slowly to the starting position.', 'Tahan sebentar, lalu kembali perlahan ke posisi awal.'),
    ],
  ],
  'push-up': [
    '0077',
    'Push Ups',
    ['triceps', 'shoulders'],
    [
      s(
        'Lie face down with your feet together, resting on the balls of your feet.',
        'Telungkup dengan kaki rapat, bertumpu pada ujung telapak kaki.',
      ),
      s(
        'Place your hands shoulder width apart on either side of your chest and draw your abs in.',
        'Letakkan tangan selebar bahu di kedua sisi dada dan kencangkan perut.',
      ),
      s('Push your body up until your arms are straight.', 'Dorong badan ke atas sampai lengan lurus.'),
      s(
        'Lower your body back towards the floor with control.',
        'Turunkan badan kembali mendekati lantai dengan terkontrol.',
      ),
    ],
    [
      s(
        'Keep your head and neck in line with your body, and do not let your back sag or rise.',
        'Jaga kepala dan leher segaris dengan badan, dan jangan biarkan punggung melengkung turun atau naik.',
      ),
    ],
  ],

  // ---- Back ----
  // Steps rewritten for MAFIT: the source text was unclear (docs/phase-5-guide-text-review.md).
  deadlift: [
    '0099',
    'Barbell Dead Lifts',
    ['hamstrings', 'calves'],
    [
      s(
        'Stand with your feet about hip width apart and the bar over the middle of your feet.',
        'Berdiri dengan kaki kira-kira selebar pinggul dan barbel berada di atas bagian tengah kaki.',
      ),
      s(
        'Bend at your hips and knees and grasp the bar with an overhand grip just outside your legs.',
        'Tekuk pinggul dan lutut, lalu pegang barbel dengan pegangan overhand tepat di luar kaki.',
      ),
      s(
        'Keep your back straight and draw your abs in before you lift.',
        'Luruskan punggung dan kencangkan perut sebelum mengangkat.',
      ),
      s(
        'Stand up by straightening your knees and hips together, keeping the bar close to your legs and your arms straight.',
        'Berdiri dengan meluruskan lutut dan pinggul bersamaan, barbel tetap dekat ke kaki dan lengan lurus.',
      ),
      s(
        'Lower the bar with control: push your hips back, then bend your knees, with your back straight.',
        'Turunkan barbel dengan terkontrol: dorong pinggul ke belakang, lalu tekuk lutut, punggung tetap lurus.',
      ),
    ],
    [
      s(
        'This is an advanced exercise: master the form with a light weight first.',
        'Ini latihan tingkat lanjut: kuasai tekniknya dengan beban ringan dulu.',
      ),
    ],
  ],
  'barbell-row': [
    '0026',
    'Reverse Grips Bent Over Barbell Rows',
    ['biceps'],
    [
      s(
        'Bend over the barbell with your knees bent and your back straight.',
        'Membungkuk di atas barbel dengan lutut ditekuk dan punggung lurus.',
      ),
      s(
        'Grasp the bar with a reverse grip (palms facing up) and slowly pull it to your abs, keeping your elbows close to your sides.',
        'Pegang barbel dengan telapak tangan menghadap ke atas (reverse grip), lalu tarik perlahan ke perut, siku tetap dekat ke badan.',
      ),
      s('Pause for a moment at the top.', 'Tahan sebentar di atas.'),
      s('Lower the bar to the starting position.', 'Turunkan barbel ke posisi awal.'),
    ],
    [
      s('Keep the weight evenly balanced between both hands.', 'Bagi beban secara seimbang di kedua tangan.'),
    ],
    true,
  ],
  't-bar-row': [
    '0029',
    'T-Bar Rows',
    ['biceps', 'shoulders'],
    [
      s('Stand with one foot on each side of the T-bar.', 'Berdiri dengan satu kaki di tiap sisi T-bar.'),
      s(
        'With your knees slightly bent and abs drawn in, grasp the handles with a narrow grip.',
        'Dengan lutut sedikit ditekuk dan perut dikencangkan, pegang handle dengan pegangan sempit.',
      ),
      s(
        'Bend at the waist until your chest is almost parallel to the floor. This is the starting position.',
        'Membungkuk sampai dada hampir sejajar lantai. Ini posisi awal.',
      ),
      s('Pull the bar towards your chest as high as you can.', 'Tarik barbel ke arah dada setinggi mungkin.'),
      s('Pause at the top, then lower the bar to the starting position.', 'Tahan sebentar di atas, lalu turunkan ke posisi awal.'),
    ],
    [
      s('Keep your back straight throughout to prevent injury.', 'Jaga punggung tetap lurus sepanjang gerakan untuk mencegah cedera.'),
      s('Keep your elbows close to your body.', 'Jaga siku tetap dekat ke badan.'),
    ],
  ],
  'pull-up': [
    '0087',
    'Pull Ups',
    ['biceps'],
    [
      s('Grab the bar with your palms facing forward.', 'Pegang bar dengan telapak tangan menghadap ke depan.'),
      s(
        'Hang with your arms extended, lean back slightly and lift your chest. This is the starting position.',
        'Bergantung dengan lengan lurus, condongkan badan sedikit ke belakang dan busungkan dada. Ini posisi awal.',
      ),
      s(
        'Pull yourself up until the bar touches your upper chest, drawing your shoulders down and back. Breathe out on the way up.',
        'Tarik badan ke atas sampai bar menyentuh dada atas, sambil menarik bahu ke bawah dan ke belakang. Buang napas saat naik.',
      ),
      s(
        'Hold for a second, then breathe in and slowly lower yourself until your arms are fully extended.',
        'Tahan satu detik, lalu tarik napas dan turun perlahan sampai lengan lurus.',
      ),
    ],
    [
      s(
        'Squeeze your back muscles at the top. Only your arms should move; your forearms just hold the bar.',
        'Kencangkan otot punggung di posisi atas. Hanya lengan yang bergerak; lengan bawah cukup memegang bar.',
      ),
    ],
  ],
  'chin-up': [
    '0090',
    'Narrow Parallel Grip Chin-ups',
    ['shoulders', 'core'],
    [
      s('Grasp the parallel handles so that your palms face each other.', 'Pegang handle paralel dengan telapak tangan saling berhadapan.'),
      s('Hang from the bar with your arms straight.', 'Bergantung dengan lengan lurus.'),
      s('Slowly pull yourself up until your chin is above the bar.', 'Tarik badan perlahan sampai dagu melewati bar.'),
      s('Lower yourself to the starting position with control.', 'Turun ke posisi awal dengan terkontrol.'),
    ],
    [
      s('Keep your body in one straight line throughout.', 'Jaga badan tetap lurus sepanjang gerakan.'),
    ],
    true,
  ],
  'lat-pulldown': [
    '0096',
    'V Bar Pull Down',
    ['biceps'],
    [
      s('Attach a V-bar to the pulldown cable.', 'Pasang V-bar di kabel pulldown.'),
      s(
        'Sit upright with your abs drawn in and grasp the bar with your palms facing each other.',
        'Duduk tegak dengan perut dikencangkan dan pegang bar dengan telapak tangan saling berhadapan.',
      ),
      s('Pull the bar straight down to your upper chest.', 'Tarik bar lurus ke bawah sampai dada atas.'),
      s(
        'Pause for a moment, then slowly return the bar to the starting position.',
        'Tahan sebentar, lalu kembalikan bar perlahan ke posisi awal.',
      ),
    ],
    [],
    true,
  ],
  'seated-cable-row': [
    '0025',
    'Seated Cable Rows',
    ['biceps'],
    [
      s(
        'Sit at a low pulley with your feet against the footrests and your knees slightly bent.',
        'Duduk di depan pulley rendah dengan kaki menempel di pijakan dan lutut sedikit ditekuk.',
      ),
      s(
        'With your abs drawn in and back straight, lean forward slightly and grasp the handle.',
        'Dengan perut dikencangkan dan punggung lurus, condong sedikit ke depan dan pegang handle.',
      ),
      s(
        'Sit upright and pull the handle towards your abs, keeping your elbows close to your body.',
        'Duduk tegak dan tarik handle ke arah perut, siku tetap dekat ke badan.',
      ),
      s('Pause for a moment, then slowly return to the starting position.', 'Tahan sebentar, lalu kembali perlahan ke posisi awal.'),
    ],
    [
      s(
        'Keep your back straight at all times and do not lock your knees.',
        'Jaga punggung tetap lurus dan jangan mengunci lutut.',
      ),
    ],
  ],
  'straight-arm-pulldown': [
    '0092',
    'Straight Arm Push Down',
    ['triceps'],
    [
      s('Grasp a wide pulldown bar with a wide grip.', 'Pegang bar pulldown lebar dengan pegangan lebar.'),
      s('Stand upright with your abs drawn in.', 'Berdiri tegak dengan perut dikencangkan.'),
      s(
        'Keeping a slight bend in your elbows and your wrists steady, pull the bar down to your upper thighs.',
        'Dengan siku sedikit ditekuk dan pergelangan tangan stabil, tarik bar ke bawah sampai paha atas.',
      ),
      s('Bring the bar back up to the starting position with control.', 'Kembalikan bar ke posisi awal dengan terkontrol.'),
    ],
  ],
  'back-extension': [
    '0103',
    'Hyperextensions',
    ['hamstrings', 'core'],
    [
      s(
        'Adjust the bench so your ankles are under the foot pads and your thighs lie across the top pad.',
        'Atur bench sehingga pergelangan kaki berada di bawah bantalan kaki dan paha bertumpu di bantalan atas.',
      ),
      s(
        'With your arms folded across your chest and your back straight, slowly bend at the waist towards the floor.',
        'Dengan tangan menyilang di dada dan punggung lurus, membungkuk perlahan ke arah lantai.',
      ),
      s('Slowly return to the starting position.', 'Kembali perlahan ke posisi awal.'),
    ],
  ],
  'barbell-shrug': [
    '0030',
    'Barbell Shrugs',
    [],
    [
      s('Stand with your abs drawn in and your back straight.', 'Berdiri dengan perut dikencangkan dan punggung lurus.'),
      s(
        'Hold a barbell at arm’s length with a grip a little wider than shoulder width.',
        'Pegang barbel dengan lengan lurus, pegangan sedikit lebih lebar dari bahu.',
      ),
      s('Let your shoulders drop as low as possible.', 'Turunkan bahu serendah mungkin.'),
      s('Raise your shoulders as high as possible.', 'Angkat bahu setinggi mungkin.'),
      PAUSE_RETURN,
    ],
    [s('Do not arch your back during the exercise.', 'Jangan melengkungkan punggung selama gerakan.')],
  ],

  // ---- Shoulders ----
  'overhead-press': [
    '0004',
    'Seated Military Press',
    ['triceps'],
    [
      s(
        'Sit on the bench with your back straight and your abs drawn in.',
        'Duduk di bench dengan punggung lurus dan perut dikencangkan.',
      ),
      s(
        'Grip the bar with your palms facing forward and your hands shoulder width apart.',
        'Pegang barbel dengan telapak tangan menghadap ke depan dan tangan selebar bahu.',
      ),
      s(
        'With the bar in front of your head, press it up until your arms are extended but not locked.',
        'Dengan barbel di depan kepala, dorong ke atas sampai lengan lurus tetapi tidak terkunci.',
      ),
      s('Pause at the top, then lower the bar to the starting position with control.', 'Tahan sebentar di atas, lalu turunkan ke posisi awal dengan terkontrol.'),
    ],
    [
      s(
        'Keep your hips, knees and ankles at about 90 degrees for good posture.',
        'Jaga pinggul, lutut, dan pergelangan kaki sekitar 90 derajat agar postur tetap baik.',
      ),
    ],
    true,
  ],
  'dumbbell-shoulder-press': [
    '0038',
    'One Arm Dumbbell Shoulder Press',
    ['triceps'],
    [
      s(
        'Stand with your feet shoulder width apart, back straight and abs drawn in.',
        'Berdiri dengan kaki selebar bahu, punggung lurus, dan perut dikencangkan.',
      ),
      s(
        'Hold the dumbbell at shoulder height with your elbow bent.',
        'Pegang dumbel setinggi bahu dengan siku ditekuk.',
      ),
      s('Press the dumbbell straight up until your arm is fully extended.', 'Dorong dumbel lurus ke atas sampai lengan lurus.'),
      s('Lower it to the starting position with control.', 'Turunkan ke posisi awal dengan terkontrol.'),
    ],
    [],
    true,
  ],
  'lateral-raise': [
    '0018',
    'Lateral Dumbbell Raises',
    ['forearms'],
    [
      s(
        'Hold a dumbbell in each hand at your sides, palms facing your body.',
        'Pegang dumbel di tiap tangan di samping badan, telapak tangan menghadap badan.',
      ),
      s(
        'Stand with your feet shoulder width apart, abs drawn in and knees slightly bent.',
        'Berdiri dengan kaki selebar bahu, perut dikencangkan, dan lutut sedikit ditekuk.',
      ),
      s(
        'Keeping your torso still and a slight bend in your elbows, raise your arms out to the sides.',
        'Dengan badan diam dan siku sedikit ditekuk, angkat lengan ke samping.',
      ),
      s(
        'Stop when your arms are level with your shoulders, palms facing the floor.',
        'Berhenti saat lengan sejajar bahu, telapak tangan menghadap lantai.',
      ),
      s('Hold for a moment, then lower your arms with control.', 'Tahan sebentar, lalu turunkan lengan dengan terkontrol.'),
    ],
    [
      s('Stay upright and do not arch your back.', 'Tetap tegak dan jangan melengkungkan punggung.'),
    ],
  ],
  'front-raise': [
    '0033',
    'Front Dumbbell Raise',
    [],
    [
      s(
        'Stand with a dumbbell in each hand (overhand grip), feet shoulder width apart and abs drawn in.',
        'Berdiri dengan dumbel di tiap tangan (pegangan overhand), kaki selebar bahu, dan perut dikencangkan.',
      ),
      s('Keeping your arm straight, raise your left arm to just above shoulder height.', 'Dengan lengan lurus, angkat lengan kiri sampai sedikit di atas bahu.'),
      s(
        'Pause, lower the weight with control, then repeat with your right arm.',
        'Tahan sebentar, turunkan dengan terkontrol, lalu ulangi dengan lengan kanan.',
      ),
    ],
  ],
  'rear-delt-fly': [
    '0032',
    'Bent Over Rear Deltoid Raise With Head On Bench',
    [],
    [
      s(
        'Rest your forehead on an incline bench so you are bent over with your back parallel to the floor. Draw your abs in.',
        'Tumpukan dahi di bench miring sehingga badan membungkuk dengan punggung sejajar lantai. Kencangkan perut.',
      ),
      s(
        'Hold the dumbbells with your arms hanging down and your elbows slightly bent.',
        'Pegang dumbel dengan lengan menggantung dan siku sedikit ditekuk.',
      ),
      s('Slowly raise the dumbbells out to shoulder height.', 'Angkat dumbel perlahan ke samping sampai setinggi bahu.'),
      s('Pause for a moment, then return to the starting position.', 'Tahan sebentar, lalu kembali ke posisi awal.'),
    ],
    [
      s('Keep your back straight and parallel to the floor.', 'Jaga punggung tetap lurus dan sejajar lantai.'),
    ],
    true,
  ],
  'upright-row': [
    '0014',
    'Upright Barbell Rows',
    ['biceps', 'back'],
    [
      s(
        'Stand with your feet shoulder width apart, abs drawn in and back straight.',
        'Berdiri dengan kaki selebar bahu, perut dikencangkan, dan punggung lurus.',
      ),
      s(
        'Hold the bar in front of your thighs with your hands shoulder width apart.',
        'Pegang barbel di depan paha dengan tangan selebar bahu.',
      ),
      s('Raise the bar towards your chin with control.', 'Angkat barbel ke arah dagu dengan terkontrol.'),
      s('Pause at the top, then lower the bar to the starting position.', 'Tahan sebentar di atas, lalu turunkan ke posisi awal.'),
    ],
    [s('Do not arch your back as you raise the bar.', 'Jangan melengkungkan punggung saat mengangkat barbel.')],
  ],

  // ---- Biceps ----
  'barbell-curl': [
    '0211',
    'Biceps Curls with Barbell',
    ['shoulders', 'forearms'],
    [
      STAND_CURL,
      s(
        'Hold a barbell with your palms facing up, about shoulder width apart, arms extended in front of your thighs.',
        'Pegang barbel dengan telapak tangan menghadap ke atas, selebar bahu, lengan lurus di depan paha.',
      ),
      s('Bending only your elbows, curl the bar up to your upper chest.', 'Hanya dengan menekuk siku, angkat barbel sampai dada atas.'),
      PAUSE_RETURN,
    ],
    [NO_SWING],
  ],
  'dumbbell-curl': [
    '0224',
    'Biceps Curl with Dumbbell',
    ['forearms'],
    [
      STAND_CURL,
      s(
        'Hold a dumbbell in each hand at your sides, palms facing forward.',
        'Pegang dumbel di tiap tangan di samping badan, telapak tangan menghadap ke depan.',
      ),
      s(
        'Keeping your elbows at your sides, curl the dumbbells up towards your shoulders.',
        'Dengan siku tetap di samping badan, angkat dumbel ke arah bahu.',
      ),
      s('Lower the dumbbells slowly to the starting position.', 'Turunkan dumbel perlahan ke posisi awal.'),
    ],
    [s('Do not swing your body.', 'Jangan mengayunkan badan.')],
  ],
  'hammer-curl': [
    '0227',
    'Biceps Hammer Curl with Dumbbell',
    [],
    [
      STAND_CURL,
      s(
        'Hold a dumbbell in each hand at your sides, palms facing each other.',
        'Pegang dumbel di tiap tangan di samping badan, telapak tangan saling berhadapan.',
      ),
      s(
        'Keeping your elbows at your sides, curl the dumbbells up towards your shoulders.',
        'Dengan siku tetap di samping badan, angkat dumbel ke arah bahu.',
      ),
      s('Lower the dumbbells slowly to the starting position.', 'Turunkan dumbel perlahan ke posisi awal.'),
    ],
    [s('Do not turn your wrists during the exercise.', 'Jangan memutar pergelangan tangan selama gerakan.')],
  ],
  'incline-dumbbell-curl': [
    '0214',
    'Alternating Incline Curl with Dumbbell',
    [],
    [
      s('Set an incline bench at a 45 degree angle.', 'Atur bench miring 45 derajat.'),
      s(
        'Sit back on the bench with a dumbbell in each hand and your feet flat on the floor.',
        'Duduk bersandar di bench dengan dumbel di tiap tangan dan kaki menapak di lantai.',
      ),
      s('Let your arms hang down at your sides.', 'Biarkan lengan menggantung di samping badan.'),
      s(
        'Keeping your upper arm still, curl the right dumbbell up towards your shoulder.',
        'Dengan lengan atas diam, angkat dumbel kanan ke arah bahu.',
      ),
      s('Lower it with control, then repeat with your left arm.', 'Turunkan dengan terkontrol, lalu ulangi dengan lengan kiri.'),
    ],
  ],
  'preacher-curl': [
    '0239',
    'Preacher Curl with Barbell',
    ['forearms'],
    [
      s(
        'Adjust the seat so your upper arms rest flat on the pad.',
        'Atur kursi sehingga lengan atas bertumpu rata di bantalan.',
      ),
      s('Grasp the bar with palms facing up, shoulder width apart.', 'Pegang barbel dengan telapak tangan menghadap ke atas, selebar bahu.'),
      s('Rest your arms on the pad and extend them fully.', 'Letakkan lengan di bantalan dan luruskan sepenuhnya.'),
      s(
        'Keeping your arms on the pad, curl the bar up towards your head.',
        'Dengan lengan tetap di bantalan, angkat barbel ke arah kepala.',
      ),
      s('Pause for a moment, then lower the bar to the starting position.', 'Tahan sebentar, lalu turunkan barbel ke posisi awal.'),
    ],
    [s('Move slowly and with control for best results.', 'Bergerak perlahan dan terkontrol untuk hasil terbaik.')],
  ],
  'cable-curl': [
    '0212',
    'Standing Biceps Curl with Cable',
    ['forearms', 'shoulders'],
    [
      s('Attach a short bar to a low pulley.', 'Pasang bar pendek di pulley rendah.'),
      STAND_CURL,
      s(
        'Grasp the bar with palms facing up and hands fairly close together, arms extended.',
        'Pegang bar dengan telapak tangan menghadap ke atas dan tangan cukup rapat, lengan lurus.',
      ),
      s('Bending only your elbows, curl the bar up to your upper chest.', 'Hanya dengan menekuk siku, angkat bar sampai dada atas.'),
      PAUSE_RETURN,
    ],
    [NO_SWING],
  ],

  // ---- Triceps ----
  'triceps-pushdown': [
    '0205',
    'Triceps Pushdown with Cable',
    [],
    [
      s('Stand in front of a high pulley with a short bar attached.', 'Berdiri di depan pulley tinggi yang dipasangi bar pendek.'),
      s('Grasp the bar with your palms facing down.', 'Pegang bar dengan telapak tangan menghadap ke bawah.'),
      s('Draw your abs in and keep your back straight.', 'Kencangkan perut dan jaga punggung tetap lurus.'),
      s(
        'Keeping your elbows at your sides, push the bar down towards your thighs.',
        'Dengan siku tetap di samping badan, dorong bar ke bawah ke arah paha.',
      ),
      PAUSE_RETURN,
    ],
    [
      s(
        'Staggering one foot in front of the other can give a steadier stance.',
        'Menempatkan satu kaki sedikit di depan kaki lainnya bisa membuat posisi lebih stabil.',
      ),
    ],
  ],
  'overhead-triceps-extension': [
    '0198',
    'Standing Triceps Extension',
    [],
    [
      s(
        'Stand with your feet shoulder width apart, back straight and abs drawn in.',
        'Berdiri dengan kaki selebar bahu, punggung lurus, dan perut dikencangkan.',
      ),
      s('Hold one dumbbell with both hands above your head.', 'Pegang satu dumbel dengan kedua tangan di atas kepala.'),
      s('Slowly lower the dumbbell in an arc behind your head.', 'Turunkan dumbel perlahan membentuk busur ke belakang kepala.'),
      s('Slowly raise it back up to the starting position.', 'Angkat kembali perlahan ke posisi awal.'),
    ],
    [s('Keep your elbows close to your head.', 'Jaga siku tetap dekat ke kepala.')],
  ],
  'skull-crusher': [
    '0180',
    'Lying Close Grip Triceps Press to Chin with Barbell',
    [],
    [
      s('Lie on your back on a flat bench.', 'Berbaring telentang di bench datar.'),
      s('Grasp the bar with a close grip, about 15 cm apart.', 'Pegang barbel dengan pegangan sempit, jarak sekitar 15 cm.'),
      s(
        'Raise the bar straight up over your shoulders, keeping your elbows close in.',
        'Angkat barbel lurus ke atas bahu dengan siku tetap rapat.',
      ),
      s(
        'Bending only your elbows, slowly lower the bar in an arc towards your chin.',
        'Hanya dengan menekuk siku, turunkan barbel perlahan membentuk busur ke arah dagu.',
      ),
      s('Press the bar back to the starting position.', 'Dorong barbel kembali ke posisi awal.'),
    ],
  ],
  'close-grip-bench-press': [
    '0049',
    'Close Grip Barbell Bench Press',
    ['chest', 'shoulders'],
    [
      s(
        'Lie on a flat bench with your feet flat on the floor and your back flat on the bench.',
        'Berbaring di bench datar dengan telapak kaki menapak di lantai dan punggung menempel di bench.',
      ),
      s('Grasp the bar with a close grip, about 35 cm apart.', 'Pegang barbel dengan pegangan sempit, jarak sekitar 35 cm.'),
      BAR_START,
      BAR_TOUCH,
      BAR_UP,
    ],
  ],
  'triceps-kickback': [
    '0204',
    'Triceps Kickback with Dumbbell',
    [],
    [
      s(
        'Place your left knee and left hand on a flat bench, with your back at about 45 degrees.',
        'Letakkan lutut kiri dan tangan kiri di bench datar, dengan punggung sekitar 45 derajat.',
      ),
      s('Hold a dumbbell in your right hand with your right foot on the floor.', 'Pegang dumbel di tangan kanan dengan kaki kanan menapak di lantai.'),
      s(
        'Bend your right arm so the upper arm is level with your body, then extend the arm fully behind you.',
        'Tekuk lengan kanan sehingga lengan atas sejajar badan, lalu luruskan lengan sepenuhnya ke belakang.',
      ),
      s('Bend the arm back with control, then switch sides.', 'Tekuk kembali lengan dengan terkontrol, lalu ganti sisi.'),
    ],
    [s('Keep your elbow close to your body.', 'Jaga siku tetap dekat ke badan.')],
  ],
  dip: [
    '0054',
    'Chest Dips',
    ['chest', 'shoulders'],
    [
      s('Stand between the parallel bars and grip the handles.', 'Berdiri di antara palang paralel dan pegang pegangannya.'),
      s('Push yourself up until your arms are straight.', 'Dorong badan ke atas sampai lengan lurus.'),
      s(
        'With your elbows close to your body, bend your elbows and lower yourself, leaning slightly forward.',
        'Dengan siku dekat ke badan, tekuk siku dan turunkan badan sambil condong sedikit ke depan.',
      ),
      s('Push yourself back up to the starting position.', 'Dorong badan kembali ke posisi awal.'),
    ],
    [s('Do not lock your elbows at the top.', 'Jangan mengunci siku di posisi atas.')],
  ],

  // ---- Legs ----
  'back-squat': [
    '0122',
    'Barbell Squat',
    ['hamstrings'],
    [
      s('Lift the barbell off the rack and rest it on your upper back.', 'Angkat barbel dari rak dan letakkan di punggung atas.'),
      s(
        'Place your feet slightly wider than shoulder width, toes and knees pointing slightly outward.',
        'Letakkan kaki sedikit lebih lebar dari bahu, ujung kaki dan lutut sedikit mengarah ke luar.',
      ),
      SQUAT_DOWN,
      SQUAT_DEPTH,
      SQUAT_UP,
    ],
  ],
  'front-squat': [
    '0138',
    'Front Squat with Barbell',
    ['hamstrings', 'calves'],
    [
      s(
        'Rest the barbell across the front of your shoulders, holding it securely.',
        'Letakkan barbel di bagian depan bahu dan pegang dengan mantap.',
      ),
      s(
        'Keep your head and back straight, abs drawn in and toes pointing slightly outward.',
        'Jaga kepala dan punggung tetap lurus, perut dikencangkan, dan ujung kaki sedikit mengarah ke luar.',
      ),
      s('Slowly squat down until your thighs are parallel to the floor.', 'Squat perlahan sampai paha sejajar lantai.'),
      s('Slowly return to the starting position.', 'Kembali perlahan ke posisi awal.'),
    ],
    [
      s(
        'The bar sits on the front of the shoulders, which some people with back or neck complaints find easier.',
        'Barbel bertumpu di depan bahu, sehingga sebagian orang dengan keluhan punggung atau leher merasa lebih nyaman.',
      ),
      PRACTICE_UNLOADED,
    ],
  ],
  'goblet-squat': [
    '0130',
    'Squats using Dumbbells',
    ['hamstrings', 'calves'],
    [
      s('Hold a dumbbell in each hand.', 'Pegang dumbel di tiap tangan.'),
      s(
        'Stand with your feet slightly wider than shoulder width, toes and knees pointing slightly outward.',
        'Berdiri dengan kaki sedikit lebih lebar dari bahu, ujung kaki dan lutut sedikit mengarah ke luar.',
      ),
      SQUAT_DOWN,
      SQUAT_DEPTH,
      SQUAT_UP,
    ],
    [PRACTICE_UNLOADED],
    true,
  ],
  'leg-press': [
    '0127',
    'Leg Press',
    ['calves', 'hamstrings'],
    [
      s(
        'Adjust the seat so your feet reach the platform with a slight bend in your knees.',
        'Atur kursi sehingga kaki mencapai platform dengan lutut sedikit ditekuk.',
      ),
      s(
        'Place your feet shoulder width apart, press the platform out and release the safety locks.',
        'Letakkan kaki selebar bahu, dorong platform, lalu lepaskan kunci pengaman.',
      ),
      s(
        'Slowly lower the weight until your knees are at about 90 degrees, knees following the direction of your feet.',
        'Turunkan beban perlahan sampai lutut sekitar 90 derajat, dengan arah lutut mengikuti arah kaki.',
      ),
      s('Press the platform back to the starting position.', 'Dorong platform kembali ke posisi awal.'),
    ],
    [s('Do not lock your knees or bounce the weight.', 'Jangan mengunci lutut atau memantulkan beban.')],
  ],
  'hack-squat': [
    '0123',
    'Hack Squat Machine',
    ['hamstrings', 'calves'],
    [
      s('Stand in the machine with your back and shoulders against the pads.', 'Berdiri di mesin dengan punggung dan bahu menempel di bantalan.'),
      s(
        'Place your feet slightly narrower than shoulder width, toes pointing slightly outward.',
        'Letakkan kaki sedikit lebih sempit dari bahu, ujung kaki sedikit mengarah ke luar.',
      ),
      s('Release the safety levers and hold the handles.', 'Lepaskan tuas pengaman dan pegang pegangannya.'),
      s('Draw your abs in and stand upright.', 'Kencangkan perut dan berdiri tegak.'),
      s('Lower yourself by bending your knees, as if sitting down.', 'Turunkan badan dengan menekuk lutut, seperti hendak duduk.'),
      s('Push back up to the starting position.', 'Dorong kembali ke posisi awal.'),
    ],
  ],
  'leg-extension': [
    '0142',
    'Leg Extensions',
    [],
    [
      s(
        'Adjust the seat so your knees line up with the machine’s pivot and the pad sits just above your ankles.',
        'Atur kursi sehingga lutut sejajar dengan poros mesin dan bantalan berada tepat di atas pergelangan kaki.',
      ),
      s('Hold the handles, keeping your hips and back against the seat.', 'Pegang pegangan, pinggul dan punggung tetap menempel di kursi.'),
      s('Slowly extend your legs until they are straight, without locking your knees.', 'Luruskan kaki perlahan tanpa mengunci lutut.'),
      s('Hold for a moment, then return to the starting position with control.', 'Tahan sebentar, lalu kembali ke posisi awal dengan terkontrol.'),
    ],
    [s('Move with control; do not swing the weight up.', 'Bergerak terkontrol; jangan mengayunkan beban ke atas.')],
  ],
  'walking-lunge': [
    '0121',
    'Walking Lunges',
    ['hamstrings', 'glutes', 'calves'],
    [
      s('Hold a dumbbell in each hand (or a barbell across your upper back).', 'Pegang dumbel di tiap tangan (atau barbel di punggung atas).'),
      s('Stand with your feet about 20 cm apart, toes facing forward.', 'Berdiri dengan kaki berjarak sekitar 20 cm, ujung kaki menghadap ke depan.'),
      s('Take a step forward, keeping your abs drawn in and upper body upright.', 'Melangkah ke depan dengan perut dikencangkan dan badan atas tegak.'),
      s(
        'Lower your back knee towards the floor, front knee at about 90 degrees, without touching the ground.',
        'Turunkan lutut belakang ke arah lantai, lutut depan sekitar 90 derajat, tanpa menyentuh lantai.',
      ),
      s('Push off with the back foot, step through and repeat with the other leg.', 'Dorong dengan kaki belakang, melangkah maju, lalu ulangi dengan kaki lainnya.'),
    ],
    [PRACTICE_UNLOADED],
  ],
  'romanian-deadlift': [
    '0118',
    'Romanian Dead Lift',
    ['calves', 'quads', 'glutes'],
    [
      s(
        'Hold a barbell in front of your thighs with a grip slightly wider than shoulder width.',
        'Pegang barbel di depan paha dengan pegangan sedikit lebih lebar dari bahu.',
      ),
      s('Bend your knees slightly and keep your back straight.', 'Tekuk lutut sedikit dan jaga punggung tetap lurus.'),
      s(
        'Push your hips back and lower the bar along your legs, knees staying slightly bent.',
        'Dorong pinggul ke belakang dan turunkan barbel menyusuri kaki, lutut tetap sedikit ditekuk.',
      ),
      s(
        'Drive your hips forward to stand back up with the bar against your thighs.',
        'Dorong pinggul ke depan untuk kembali berdiri dengan barbel menempel di paha.',
      ),
    ],
  ],
  'lying-leg-curl': [
    '0117',
    'Lying Leg Curl Machine',
    [],
    [
      s('Lie face down on the machine with your heels under the roller pad.', 'Telungkup di mesin dengan tumit di bawah bantalan rol.'),
      s('Hold the grips and slowly curl your heels up towards your back.', 'Pegang pegangan dan tekuk kaki perlahan, bawa tumit ke arah punggung.'),
      s('Hold for a moment, then return to the starting position.', 'Tahan sebentar, lalu kembali ke posisi awal.'),
    ],
  ],
  'seated-leg-curl': [
    '0119',
    'Seated Leg Curl',
    [],
    [
      s('Adjust the machine so the pad rests just above your heels.', 'Atur mesin sehingga bantalan berada tepat di atas tumit.'),
      s('Sit upright with your abs drawn in and your legs extended in front of you.', 'Duduk tegak dengan perut dikencangkan dan kaki lurus ke depan.'),
      s('Slowly curl your legs back and hold for a moment.', 'Tekuk kaki perlahan ke belakang dan tahan sebentar.'),
      s('Return to the starting position with control.', 'Kembali ke posisi awal dengan terkontrol.'),
    ],
  ],
  'standing-calf-raise': [
    '0282',
    'Standing Calf Raises using Machine',
    [],
    [
      s(
        'Stand with the balls of your feet on the platform and your shoulders under the pads.',
        'Berdiri dengan ujung telapak kaki di platform dan bahu di bawah bantalan.',
      ),
      s('Rise up onto the balls of your feet, lifting your heels.', 'Jinjit dengan mengangkat tumit setinggi mungkin.'),
      s('Hold for a moment, then return to the starting position.', 'Tahan sebentar, lalu kembali ke posisi awal.'),
    ],
  ],
  'seated-calf-raise': [
    '0279',
    'Seated Calf Raise using Machine',
    [],
    [
      s('Sit at the calf raise machine with the balls of your feet on the platform.', 'Duduk di mesin calf raise dengan ujung telapak kaki di platform.'),
      s('Place your thighs under the pad just above your knees.', 'Letakkan paha di bawah bantalan, tepat di atas lutut.'),
      s('Release the lock and slowly raise your heels as high as possible.', 'Lepaskan kunci dan angkat tumit perlahan setinggi mungkin.'),
      PAUSE_RETURN,
    ],
    [s('Use slow, precise movements.', 'Gunakan gerakan yang pelan dan presisi.')],
  ],

  // ---- Core ----
  crunch: [
    '0291',
    'Crunches',
    [],
    [
      s(
        'Lie on your back with your feet up on a bench and your knees bent at 90 degrees.',
        'Berbaring telentang dengan kaki di atas bench dan lutut ditekuk 90 derajat.',
      ),
      s('Place your hands across your chest or beside your head.', 'Letakkan tangan menyilang di dada atau di samping kepala.'),
      s(
        'Lift your head, shoulders and upper back off the floor towards your knees, contracting your abs.',
        'Angkat kepala, bahu, dan punggung atas dari lantai ke arah lutut sambil mengencangkan perut.',
      ),
      s('Hold for a moment, then lower to the starting position.', 'Tahan sebentar, lalu turun ke posisi awal.'),
    ],
    [
      s('Keep your lower back against the floor.', 'Jaga punggung bawah tetap menempel di lantai.'),
    ],
  ],
  'cable-crunch': [
    '0288',
    'Seated Ab Crunch with Cable',
    [],
    [
      s('Attach a rope to a high pulley and place a bench in front of the machine.', 'Pasang tali di pulley tinggi dan letakkan bench di depan mesin.'),
      s(
        'Sit with your back to the machine, holding the rope over your shoulders.',
        'Duduk membelakangi mesin sambil memegang tali di atas bahu.',
      ),
      s(
        'With your feet on the floor and hips steady, bend at the waist, bringing your elbows towards your knees.',
        'Dengan kaki di lantai dan pinggul stabil, bungkukkan badan sehingga siku mendekat ke lutut.',
      ),
      s('Return to the starting position.', 'Kembali ke posisi awal.'),
    ],
    [s('Move slowly and with control.', 'Bergerak perlahan dan terkontrol.')],
    true,
  ],
  'ab-wheel-rollout': [
    '0285',
    'Ab Rollout with Barbell',
    ['back', 'shoulders'],
    [
      s('Kneel or bend over with the barbell on the floor in front of you.', 'Berlutut atau membungkuk dengan barbel di lantai di depanmu.'),
      s('Grip the bar shoulder width apart with an overhand grip.', 'Pegang barbel selebar bahu dengan pegangan overhand.'),
      s('Slowly roll the bar forward until your body is straight.', 'Gulirkan barbel perlahan ke depan sampai badan lurus.'),
      s('Roll back, raising your hips as you return to the starting position.', 'Gulirkan kembali sambil mengangkat pinggul ke posisi awal.'),
    ],
    [s('Keep your arms straight throughout.', 'Jaga lengan tetap lurus sepanjang gerakan.')],
    true,
  ],
}

const EVERKINETIC_GUIDES: Record<string, ExerciseGuide> = Object.fromEntries(
  Object.entries(ENTRIES).map(([key, [everkineticId, sourceTitle, secondaryMuscles, steps, tips = [], variant = false]]) => [
    key,
    {
      images: everkineticImages(everkineticId),
      imageCredit: 'everkinetic',
      imageAspect: EVERKINETIC_ASPECT,
      textCredit: 'everkinetic',
      sourceTitle,
      variant,
      secondaryMuscles,
      steps,
      tips,
    },
  ]),
)

export const EXERCISE_GUIDES: Readonly<Record<string, ExerciseGuide>> = { ...EVERKINETIC_GUIDES, ...MAFIT_GUIDES }

/** Guide for a built-in exercise key, or undefined for own exercises. */
export function guideFor(builtInKey: string | null): ExerciseGuide | undefined {
  return builtInKey === null ? undefined : EXERCISE_GUIDES[builtInKey]
}

/** The attribution line under a guide, or null when there is nothing to credit. */
export function guideAttribution(guide: ExerciseGuide): MessageKey | null {
  if (guide.imageCredit === 'ai') return 'guide.attributionAi'
  if (guide.imageCredit === 'wger') return 'guide.attributionWger'
  if (guide.imageCredit === 'everkinetic') {
    return guide.textCredit === 'everkinetic' ? 'guide.attribution' : 'guide.attributionImages'
  }
  return null
}

/** The note above a variant: Everkinetic's own text describes the variant too, MAFIT text does not. */
export function guideVariantNote(guide: ExerciseGuide): MessageKey | null {
  if (!guide.variant) return null
  return guide.textCredit === 'everkinetic' ? 'guide.variantNote' : 'guide.variantImageNote'
}

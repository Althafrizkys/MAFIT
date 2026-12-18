// Common mistakes for the built-in exercises, each with how to fix it (PRD 7.3, 13.23).
//
// Written for MAFIT from general training knowledge, not taken from a source and not
// checked by a coach. They do not repeat the tips in ./exerciseGuides.ts and ./mafitGuides.ts.
//
// Keyed by the built-in exercise key (src/db/builtInExercises.ts). Own exercises have none.
import type { GuideText } from './exerciseGuides.ts'

export type ExerciseMistake = { mistake: GuideText; fix: GuideText }

type Row = [mistakeEn: string, mistakeId: string, fixEn: string, fixId: string]

// Mistakes shared by similar exercises.
const ELBOWS_FLARED: Row = [
  'Elbows flared straight out to the sides',
  'Siku dibuka lurus ke samping',
  'Bring your elbows closer to your body, at about 45–70 degrees.',
  'Dekatkan siku ke badan, sekitar 45–70 derajat.',
]
const WRISTS_BENT: Row = [
  'Wrists bent back under the weight',
  'Pergelangan tangan tertekuk ke belakang',
  'Keep your wrists straight, stacked over your forearms.',
  'Jaga pergelangan tangan lurus di atas lengan bawah.',
]
const HALF_REPS_PRESS: Row = [
  'Lowering the weight only halfway',
  'Beban hanya diturunkan setengah jalan',
  'Use a lighter weight and the full range you can control.',
  'Pakai beban lebih ringan dan gerakan penuh yang bisa kamu kendalikan.',
]
const FLY_TO_PRESS: Row = [
  'Bending and straightening the elbows, so it becomes a press',
  'Siku menekuk dan lurus sehingga berubah menjadi gerakan mendorong',
  'Keep the same slight bend in your elbows from start to finish.',
  'Jaga tekukan siku yang sama dari awal sampai akhir.',
]
const ROW_MOMENTUM: Row = [
  'Jerking the weight with your upper body',
  'Menyentak beban dengan badan',
  'Keep your torso still; go lighter if you cannot.',
  'Jaga badan tetap diam; kurangi beban bila tidak bisa.',
]
const SHOULDERS_SHRUGGED: Row = [
  'Shoulders creeping up towards your ears',
  'Bahu terangkat ke arah telinga',
  'Draw your shoulders down before you pull, and keep them there.',
  'Turunkan bahu sebelum menarik, lalu jaga tetap di bawah.',
]
const HALF_REPS_HANG: Row = [
  'Stopping the descent halfway',
  'Berhenti turun di tengah jalan',
  'Lower yourself until your arms are straight before the next rep.',
  'Turun sampai lengan lurus sebelum repetisi berikutnya.',
]
const LOWER_BACK_ARCHED: Row = [
  'Arching the lower back to push the weight up',
  'Punggung bawah melengkung untuk mendorong beban',
  'Tighten your abs and glutes, and use a lighter weight.',
  'Kencangkan perut dan bokong, lalu pakai beban lebih ringan.',
]
const RAISE_TOO_HEAVY: Row = [
  'Swinging the weight up',
  'Beban diayunkan ke atas',
  'Use a lighter weight and lift it without momentum.',
  'Pakai beban lebih ringan dan angkat tanpa ayunan.',
]
const ELBOWS_FORWARD: Row = [
  'Elbows drifting forward as the weight comes up',
  'Siku bergeser ke depan saat beban naik',
  'Keep your upper arms still; only your forearms move.',
  'Jaga lengan atas tetap diam; hanya lengan bawah yang bergerak.',
]
const DROPPING_FAST: Row = [
  'Letting the weight drop on the way down',
  'Beban dijatuhkan saat turun',
  'Lower it in about two seconds.',
  'Turunkan dalam sekitar dua detik.',
]
const KNEES_IN: Row = [
  'Knees caving in on the way up',
  'Lutut masuk ke dalam saat naik',
  'Push your knees out in the direction of your toes.',
  'Dorong lutut searah jari kaki.',
]
const HEELS_UP: Row = [
  'Heels lifting off the floor',
  'Tumit terangkat dari lantai',
  'Keep your whole foot down; go less deep if needed.',
  'Jaga seluruh telapak kaki menapak; kurangi kedalaman bila perlu.',
]
const BACK_ROUNDED: Row = [
  'Lower back rounding',
  'Punggung bawah membungkuk',
  'Lower the weight only as far as your back stays straight.',
  'Turunkan beban hanya sejauh punggung masih bisa lurus.',
]
const HIPS_LIFTED: Row = [
  'Hips lifting off the pad',
  'Pinggul terangkat dari bantalan',
  'Keep your hips down; use a lighter weight if they rise.',
  'Jaga pinggul tetap menempel; kurangi beban bila terangkat.',
]
const CALF_BOUNCE: Row = [
  'Bouncing through quick reps',
  'Repetisi cepat sambil memantul',
  'Pause for a second at the top and at the bottom.',
  'Tahan satu detik di posisi atas dan bawah.',
]
const CALF_SHORT: Row = [
  'Using only a small part of the movement',
  'Gerakan terlalu pendek',
  'Let your heels drop below the platform, then rise as high as you can.',
  'Turunkan tumit melewati tepi pijakan, lalu naik setinggi mungkin.',
]
const NECK_PULLED: Row = [
  'Pulling your head forward with your hands',
  'Kepala ditarik dengan tangan',
  'Keep your hands light and your chin slightly away from your chest.',
  'Tangan cukup menempel ringan; beri jarak antara dagu dan dada.',
]
const BREATH_HELD: Row = [
  'Holding your breath',
  'Menahan napas',
  'Take slow, steady breaths for the whole set.',
  'Bernapas pelan dan teratur sepanjang set.',
]
const HEAD_DROPPED: Row = [
  'Head hanging down or looking up',
  'Kepala menunduk atau mendongak',
  'Look at the floor just ahead of your hands, with your neck straight.',
  'Lihat lantai sedikit di depan tangan, leher tetap lurus.',
]
const OVERSTRIDING: Row = [
  'Landing with your foot far in front of you',
  'Kaki mendarat terlalu jauh di depan badan',
  'Shorten your stride and take quicker steps.',
  'Perpendek langkah dan percepat iramanya.',
]
const TOO_FAST: Row = [
  'Starting too fast',
  'Memulai terlalu cepat',
  'Keep the first minutes easy, then speed up little by little.',
  'Mulai santai di menit-menit awal, lalu percepat sedikit demi sedikit.',
]
const SHOULDERS_TENSE: Row = [
  'Tense shoulders and a tight grip',
  'Bahu tegang dan genggaman terlalu kuat',
  'Drop your shoulders and loosen your hands now and then.',
  'Turunkan bahu dan kendurkan tangan sesekali.',
]
const HEAVY_PEDALLING: Row = [
  'Grinding slowly against too much resistance',
  'Mengayuh pelan dengan beban terlalu berat',
  'Lower the resistance until you can pedal smoothly.',
  'Kurangi beban kayuhan sampai putarannya lancar.',
]
const SLOUCHED: Row = [
  'Slouching over the machine',
  'Badan membungkuk ke arah mesin',
  'Lift your chest and look ahead.',
  'Tegakkan dada dan arahkan pandangan ke depan.',
]

const ENTRIES: Readonly<Record<string, readonly [Row, Row]>> = {
  // Chest
  'bench-press': [
    ELBOWS_FLARED,
    [
      'Bouncing the bar off your chest',
      'Barbel dipantulkan dari dada',
      'Touch your chest gently, then press.',
      'Sentuh dada dengan pelan, lalu dorong.',
    ],
  ],
  'incline-bench-press': [
    ELBOWS_FLARED,
    [
      'Hips lifting off the bench',
      'Pinggul terangkat dari bench',
      'Keep your hips on the seat and press your feet into the floor.',
      'Jaga pinggul tetap di dudukan dan tekan kaki ke lantai.',
    ],
  ],
  'decline-bench-press': [
    [
      'Lowering the bar towards your neck',
      'Barbel turun ke arah leher',
      'Bring the bar to your lower chest on every rep.',
      'Arahkan barbel ke dada bagian bawah di setiap repetisi.',
    ],
    [
      'Lifting without your legs secured',
      'Mengangkat tanpa kaki terkunci',
      'Hook your legs under the pads before you take the bar.',
      'Kaitkan kaki di bawah bantalan sebelum mengambil barbel.',
    ],
  ],
  'dumbbell-bench-press': [ELBOWS_FLARED, WRISTS_BENT],
  'incline-dumbbell-press': [
    [
      'Bench set too upright, so your shoulders do the work',
      'Bench terlalu tegak sehingga bahu yang bekerja',
      'Set the bench at 45 degrees or a little lower.',
      'Atur bench pada 45 derajat atau sedikit lebih rendah.',
    ],
    HALF_REPS_PRESS,
  ],
  'dumbbell-fly': [
    FLY_TO_PRESS,
    [
      'Lowering the dumbbells too far',
      'Dumbel diturunkan terlalu rendah',
      'Stop when you feel a stretch, at about chest height.',
      'Berhenti saat dada terasa tertarik, kira-kira setinggi dada.',
    ],
  ],
  'cable-crossover': [
    FLY_TO_PRESS,
    [
      'Rocking your body to move the weight',
      'Badan ikut berayun untuk menggerakkan beban',
      'Use a lighter weight and keep your torso still.',
      'Pakai beban lebih ringan dan jaga badan tetap diam.',
    ],
  ],
  'machine-chest-press': [
    [
      'Shoulders rolling forward off the pad',
      'Bahu maju dan lepas dari sandaran',
      'Keep your shoulder blades against the pad as you press.',
      'Jaga tulang belikat tetap menempel saat mendorong.',
    ],
    [
      'Letting the weight stack slam between reps',
      'Tumpukan beban dibanting di antara repetisi',
      'Stop just before the plates touch.',
      'Berhenti tepat sebelum pelat beban bersentuhan.',
    ],
  ],
  'pec-deck': [
    [
      'Seat too low or too high',
      'Dudukan terlalu rendah atau terlalu tinggi',
      'Adjust it until your elbows are level with your chest.',
      'Atur sampai siku sejajar dengan dada.',
    ],
    [
      'Opening your arms too far back',
      'Lengan dibuka terlalu jauh ke belakang',
      'Stop when your elbows are in line with your shoulders.',
      'Berhenti saat siku segaris dengan bahu.',
    ],
  ],
  'push-up': [
    ELBOWS_FLARED,
    [
      'Going down only halfway',
      'Turun hanya setengah jalan',
      'Lower your chest close to the floor; rest on your knees if that is too hard.',
      'Turunkan dada sampai dekat lantai; bertumpu pada lutut bila terlalu berat.',
    ],
  ],
  // Back
  deadlift: [
    [
      'Hips shooting up before the bar moves',
      'Pinggul naik lebih dulu sebelum barbel terangkat',
      'Lift your chest and hips at the same speed.',
      'Angkat dada dan pinggul dengan kecepatan yang sama.',
    ],
    [
      'Leaning back at the top',
      'Badan condong ke belakang di posisi atas',
      'Finish standing straight, with your glutes tight.',
      'Akhiri dengan berdiri tegak dan bokong dikencangkan.',
    ],
  ],
  'barbell-row': [
    [
      'Standing up a little more with every rep',
      'Badan makin tegak di setiap repetisi',
      'Hold the same torso angle for the whole set.',
      'Jaga sudut badan yang sama sepanjang set.',
    ],
    BACK_ROUNDED,
  ],
  't-bar-row': [
    ROW_MOMENTUM,
    [
      'Cutting the stretch at the bottom short',
      'Lengan tidak diluruskan di posisi bawah',
      'Let your arms straighten fully before the next pull.',
      'Luruskan lengan sepenuhnya sebelum tarikan berikutnya.',
    ],
  ],
  'one-arm-dumbbell-row': [
    [
      'Pulling the dumbbell towards your shoulder',
      'Dumbel ditarik ke arah bahu',
      'Pull your elbow back towards your hip.',
      'Tarik siku ke belakang, ke arah pinggul.',
    ],
    [
      'Rounding your back',
      'Punggung membungkuk',
      'Lift your chest slightly and tighten your abs.',
      'Angkat dada sedikit dan kencangkan perut.',
    ],
  ],
  'pull-up': [
    [
      'Kicking or swinging to get up',
      'Menendang atau berayun untuk naik',
      'Cross your feet, stay still, and use a band or machine for help if needed.',
      'Silangkan kaki, jaga badan diam, dan pakai bantuan band atau mesin bila perlu.',
    ],
    HALF_REPS_HANG,
  ],
  'chin-up': [SHOULDERS_SHRUGGED, HALF_REPS_HANG],
  'lat-pulldown': [
    [
      'Leaning far back to pull the weight',
      'Badan condong jauh ke belakang untuk menarik',
      'Lean back only slightly and keep that angle.',
      'Condong sedikit saja dan jaga sudut itu.',
    ],
    SHOULDERS_SHRUGGED,
  ],
  'seated-cable-row': [
    [
      'Rocking back and forth with every rep',
      'Badan berayun maju mundur di setiap repetisi',
      'Keep your torso upright and let your arms do the moving.',
      'Jaga badan tegak dan biarkan lengan yang bergerak.',
    ],
    SHOULDERS_SHRUGGED,
  ],
  'machine-row': [
    [
      'Pulling with your arms only',
      'Menarik dengan lengan saja',
      'Start each rep by drawing your shoulder blades back.',
      'Mulai setiap repetisi dengan menarik tulang belikat ke belakang.',
    ],
    DROPPING_FAST,
  ],
  'straight-arm-pulldown': [
    [
      'Bending the elbows, so it becomes a triceps exercise',
      'Siku menekuk sehingga berubah menjadi latihan trisep',
      'Keep the same slight bend and move only at your shoulders.',
      'Jaga tekukan siku yang sama dan gerakkan hanya dari bahu.',
    ],
    [
      'Using your body weight to push the bar down',
      'Mendorong bar ke bawah dengan berat badan',
      'Use a lighter weight and keep your torso still.',
      'Pakai beban lebih ringan dan jaga badan tetap diam.',
    ],
  ],
  'back-extension': [
    [
      'Bending backwards at the top',
      'Badan melengkung ke belakang di posisi atas',
      'Stop when your body forms a straight line.',
      'Berhenti saat badan membentuk garis lurus.',
    ],
    [
      'Swinging up with speed',
      'Naik dengan ayunan cepat',
      'Rise slowly and squeeze your glutes.',
      'Naik perlahan sambil mengencangkan bokong.',
    ],
  ],
  'barbell-shrug': [
    [
      'Rolling your shoulders in circles',
      'Bahu diputar melingkar',
      'Move straight up and straight down.',
      'Gerakkan lurus ke atas dan lurus ke bawah.',
    ],
    [
      'Bending your elbows to help',
      'Siku menekuk untuk membantu',
      'Keep your arms straight; they only hold the bar.',
      'Jaga lengan lurus; lengan hanya memegang barbel.',
    ],
  ],
  // Shoulders
  'overhead-press': [
    LOWER_BACK_ARCHED,
    [
      'Pressing the bar forward, away from your head',
      'Barbel didorong ke depan menjauhi kepala',
      'Press straight up, so the bar ends above your head.',
      'Dorong lurus ke atas sampai barbel berada di atas kepala.',
    ],
  ],
  'dumbbell-shoulder-press': [
    LOWER_BACK_ARCHED,
    [
      'Leaning to the side',
      'Badan miring ke samping',
      'Stay upright and choose a weight you can press without leaning.',
      'Tetap tegak dan pilih beban yang bisa didorong tanpa miring.',
    ],
  ],
  'machine-shoulder-press': [
    [
      'Seat too low, so you start with your hands behind your shoulders',
      'Dudukan terlalu rendah sehingga tangan mulai dari belakang bahu',
      'Raise the seat until your hands start just in front of your shoulders.',
      'Naikkan dudukan sampai tangan mulai sedikit di depan bahu.',
    ],
    HALF_REPS_PRESS,
  ],
  'arnold-press': [
    [
      'Turning your palms only at the top',
      'Telapak tangan baru diputar di posisi atas',
      'Spread the turn over the whole press.',
      'Putar telapak sedikit demi sedikit sepanjang dorongan.',
    ],
    WRISTS_BENT,
  ],
  'lateral-raise': [
    RAISE_TOO_HEAVY,
    [
      'Shrugging your shoulders as your arms rise',
      'Bahu ikut terangkat saat lengan naik',
      'Keep your shoulders down and lead with your elbows.',
      'Jaga bahu tetap turun dan pimpin gerakan dengan siku.',
    ],
  ],
  'cable-lateral-raise': [
    [
      'Raising your arm well above your shoulder',
      'Lengan diangkat jauh melewati bahu',
      'Stop at shoulder height.',
      'Berhenti setinggi bahu.',
    ],
    DROPPING_FAST,
  ],
  'front-raise': [
    RAISE_TOO_HEAVY,
    [
      'Leaning back as the weight rises',
      'Badan condong ke belakang saat beban naik',
      'Tighten your abs and stay upright.',
      'Kencangkan perut dan tetap tegak.',
    ],
  ],
  'rear-delt-fly': [
    RAISE_TOO_HEAVY,
    [
      'Pulling your elbows back as in a row',
      'Siku ditarik ke belakang seperti gerakan row',
      'Move your arms out to the sides, in a wide arc.',
      'Gerakkan lengan ke samping membentuk busur lebar.',
    ],
  ],
  'face-pull': [
    [
      'Pulling the rope down to your chest',
      'Tali ditarik ke arah dada',
      'Pull towards your eyes or forehead.',
      'Tarik ke arah mata atau dahi.',
    ],
    [
      'Leaning back to move the weight',
      'Badan condong ke belakang untuk menarik',
      'Use a lighter weight and stand still.',
      'Pakai beban lebih ringan dan berdiri diam.',
    ],
  ],
  'upright-row': [
    [
      'Pulling your elbows above shoulder height',
      'Siku ditarik lebih tinggi dari bahu',
      'Stop when your elbows are level with your shoulders.',
      'Berhenti saat siku sejajar dengan bahu.',
    ],
    [
      'Letting the bar drift away from your body',
      'Barbel menjauh dari badan',
      'Keep the bar close to your body all the way up.',
      'Jaga barbel dekat ke badan sepanjang gerakan.',
    ],
  ],
  // Biceps
  'barbell-curl': [ELBOWS_FORWARD, DROPPING_FAST],
  'dumbbell-curl': [
    ELBOWS_FORWARD,
    [
      'Not straightening your arms at the bottom',
      'Lengan tidak diluruskan di posisi bawah',
      'Lower the dumbbells until your arms are almost straight.',
      'Turunkan dumbel sampai lengan hampir lurus.',
    ],
  ],
  'hammer-curl': [ELBOWS_FORWARD, DROPPING_FAST],
  'incline-dumbbell-curl': [
    [
      'Lifting your shoulders off the bench',
      'Bahu terangkat dari bench',
      'Keep your back and shoulders against the bench.',
      'Jaga punggung dan bahu menempel di bench.',
    ],
    ELBOWS_FORWARD,
  ],
  'preacher-curl': [
    [
      'Lifting your elbows off the pad',
      'Siku terangkat dari bantalan',
      'Keep your upper arms flat on the pad; use a lighter weight if needed.',
      'Jaga lengan atas menempel di bantalan; kurangi beban bila perlu.',
    ],
    [
      'Dropping quickly into the bottom position',
      'Turun terlalu cepat ke posisi bawah',
      'Slow down most over the last part of the way down.',
      'Pelankan gerakan terutama di bagian akhir saat turun.',
    ],
  ],
  'cable-curl': [
    [
      'Standing too far from the machine',
      'Berdiri terlalu jauh dari mesin',
      'Stand close, so the cable pulls almost straight down.',
      'Berdiri dekat supaya kabel menarik hampir lurus ke bawah.',
    ],
    ELBOWS_FORWARD,
  ],
  // Triceps
  'triceps-pushdown': [
    [
      'Elbows moving away from your sides',
      'Siku menjauh dari sisi badan',
      'Pin your elbows to your sides and move only your forearms.',
      'Tempelkan siku di sisi badan dan gerakkan hanya lengan bawah.',
    ],
    [
      'Leaning over the bar to push it down',
      'Badan menindih bar untuk mendorongnya',
      'Use a lighter weight and stay upright.',
      'Pakai beban lebih ringan dan tetap tegak.',
    ],
  ],
  'overhead-triceps-extension': [
    LOWER_BACK_ARCHED,
    [
      'Moving your upper arms',
      'Lengan atas ikut bergerak',
      'Keep your upper arms upright and bend only at the elbows.',
      'Jaga lengan atas tetap tegak dan tekuk hanya di siku.',
    ],
  ],
  'skull-crusher': [
    [
      'Elbows spreading apart',
      'Siku melebar ke samping',
      'Keep your elbows shoulder width apart, pointing up.',
      'Jaga siku selebar bahu dan mengarah ke atas.',
    ],
    [
      'Lowering the bar too fast towards your face',
      'Barbel turun terlalu cepat ke arah wajah',
      'Lower it slowly and choose a weight you control easily.',
      'Turunkan perlahan dan pilih beban yang mudah kamu kendalikan.',
    ],
  ],
  'close-grip-bench-press': [
    [
      'Gripping the bar too narrowly',
      'Pegangan terlalu rapat',
      'Keep your hands about shoulder width apart, so your wrists stay straight.',
      'Jaga jarak tangan kira-kira selebar bahu supaya pergelangan tetap lurus.',
    ],
    [
      'Elbows flaring out',
      'Siku membuka ke samping',
      'Keep your elbows close to your sides.',
      'Jaga siku tetap dekat ke sisi badan.',
    ],
  ],
  'triceps-kickback': [
    [
      'Letting your upper arm drop',
      'Lengan atas turun',
      'Keep your upper arm level with your body for the whole set.',
      'Jaga lengan atas sejajar badan sepanjang set.',
    ],
    RAISE_TOO_HEAVY,
  ],
  dip: [
    [
      'Going too deep',
      'Turun terlalu dalam',
      'Stop when your upper arms are about parallel to the floor.',
      'Berhenti saat lengan atas kira-kira sejajar lantai.',
    ],
    [
      'Shoulders creeping up towards your ears',
      'Bahu terangkat ke arah telinga',
      'Push your shoulders down and keep your chest up.',
      'Tekan bahu ke bawah dan jaga dada tetap terangkat.',
    ],
  ],
  // Forearms
  'wrist-curl': [
    [
      'Forearm lifting off your thigh',
      'Lengan bawah terangkat dari paha',
      'Use a lighter dumbbell and press your forearm down.',
      'Pakai dumbel lebih ringan dan tekan lengan bawah ke paha.',
    ],
    DROPPING_FAST,
  ],
  'dead-hang': [
    [
      'Hanging completely slack in your shoulders',
      'Bahu dibiarkan lemas sepenuhnya',
      'Draw your shoulders slightly down, away from your ears.',
      'Tarik bahu sedikit ke bawah, menjauhi telinga.',
    ],
    [
      'Holding the bar with your fingertips',
      'Memegang palang dengan ujung jari',
      'Wrap your whole hand and thumb around the bar.',
      'Genggam palang dengan seluruh tangan dan ibu jari.',
    ],
  ],
  // Legs
  'back-squat': [KNEES_IN, HEELS_UP],
  'front-squat': [
    [
      'Elbows dropping, so the bar rolls forward',
      'Siku turun sehingga barbel menggelinding ke depan',
      'Keep your elbows high and your chest up.',
      'Jaga siku tetap tinggi dan dada terangkat.',
    ],
    KNEES_IN,
  ],
  'goblet-squat': [
    [
      'Upper body falling forward',
      'Badan jatuh ke depan',
      'Keep your chest up and the weight close to your body.',
      'Jaga dada terangkat dan beban dekat ke badan.',
    ],
    KNEES_IN,
  ],
  'leg-press': [
    [
      'Lower back curling off the pad at the bottom',
      'Punggung bawah terangkat dari sandaran di posisi bawah',
      'Stop a little earlier, while your hips are still on the seat.',
      'Berhenti sedikit lebih awal, selagi pinggul masih menempel di dudukan.',
    ],
    KNEES_IN,
  ],
  'hack-squat': [
    [
      'Hips coming away from the pad',
      'Pinggul lepas dari bantalan',
      'Keep your hips and back against the pad for the whole rep.',
      'Jaga pinggul dan punggung menempel sepanjang repetisi.',
    ],
    [
      'Heels lifting off the platform',
      'Tumit terangkat dari pijakan',
      'Place your feet a little higher and push through your heels.',
      'Letakkan kaki sedikit lebih tinggi dan dorong lewat tumit.',
    ],
  ],
  'leg-extension': [
    [
      'Letting the weight drop back down',
      'Beban dibiarkan jatuh kembali',
      'Take about two seconds to bend your knees again.',
      'Tekuk lutut kembali dalam sekitar dua detik.',
    ],
    [
      'Hips lifting off the seat',
      'Pinggul terangkat dari dudukan',
      'Hold the handles and use a lighter weight.',
      'Pegang handle dan pakai beban lebih ringan.',
    ],
  ],
  'bulgarian-split-squat': [
    [
      'Front foot too close to the bench',
      'Kaki depan terlalu dekat ke bench',
      'Step forward until your front heel stays down at the bottom.',
      'Majukan kaki sampai tumit depan tetap menapak di posisi bawah.',
    ],
    [
      'Pushing off with your back foot',
      'Mendorong dengan kaki belakang',
      'Put your weight on the front leg; the back foot is only for balance.',
      'Tumpukan berat di kaki depan; kaki belakang hanya untuk keseimbangan.',
    ],
  ],
  'walking-lunge': [
    [
      'Feet in one line, so you lose balance',
      'Kaki melangkah di satu garis sehingga mudah goyah',
      'Keep your feet hip width apart as you step.',
      'Jaga jarak kaki selebar pinggul saat melangkah.',
    ],
    [
      'Front knee caving in',
      'Lutut depan masuk ke dalam',
      'Keep your front knee in line with your toes.',
      'Jaga lutut depan searah jari kaki.',
    ],
  ],
  'bodyweight-squat': [
    [
      'Rounding your back at the bottom',
      'Punggung membungkuk di posisi bawah',
      'Go only as low as your back stays straight.',
      'Turun hanya sejauh punggung masih bisa lurus.',
    ],
    [
      'Dropping down quickly',
      'Turun terlalu cepat',
      'Take about two seconds on the way down.',
      'Turun dalam sekitar dua detik.',
    ],
  ],
  'romanian-deadlift': [
    BACK_ROUNDED,
    [
      'Bending your knees more and more, like a squat',
      'Lutut makin menekuk seperti squat',
      'Keep the same slight bend and push your hips back.',
      'Jaga tekukan lutut tetap kecil dan dorong pinggul ke belakang.',
    ],
  ],
  'lying-leg-curl': [HIPS_LIFTED, DROPPING_FAST],
  'seated-leg-curl': [
    [
      'Thighs lifting off the seat',
      'Paha terangkat dari dudukan',
      'Set the thigh pad snugly before you start.',
      'Atur bantalan paha sampai pas sebelum mulai.',
    ],
    [
      'Stopping before your legs are straight again',
      'Berhenti sebelum kaki lurus kembali',
      'Return all the way, slowly, before the next rep.',
      'Kembali sepenuhnya dengan pelan sebelum repetisi berikutnya.',
    ],
  ],
  'standing-calf-raise': [
    CALF_BOUNCE,
    [
      'Bending your knees to push the weight',
      'Lutut menekuk untuk mendorong beban',
      'Keep your legs straight, without locking your knees.',
      'Jaga kaki tetap lurus tanpa mengunci lutut.',
    ],
  ],
  'seated-calf-raise': [CALF_SHORT, CALF_BOUNCE],
  'hip-thrust': [
    [
      'Feet too close or too far away',
      'Kaki terlalu dekat atau terlalu jauh',
      'Place them so your shins are upright at the top.',
      'Letakkan kaki supaya tulang kering tegak di posisi atas.',
    ],
    [
      'Stopping before your hips are fully up',
      'Berhenti sebelum pinggul terangkat penuh',
      'Lift until your thighs are level with your body; go lighter if needed.',
      'Angkat sampai paha sejajar badan; kurangi beban bila perlu.',
    ],
  ],
  'glute-bridge': [
    [
      'Arching your lower back instead of lifting your hips',
      'Punggung bawah melengkung, bukan pinggul yang terangkat',
      'Tighten your abs first, then lift with your glutes.',
      'Kencangkan perut dulu, lalu angkat dengan bokong.',
    ],
    [
      'Knees falling outwards or inwards',
      'Lutut jatuh ke luar atau ke dalam',
      'Keep your knees hip width apart.',
      'Jaga jarak lutut selebar pinggul.',
    ],
  ],
  'wall-sit': [
    [
      'Knees far in front of your ankles',
      'Lutut jauh melewati pergelangan kaki',
      'Move your feet forward until your shins are upright.',
      'Majukan kaki sampai tulang kering tegak.',
    ],
    BREATH_HELD,
  ],
  // Core
  crunch: [
    NECK_PULLED,
    [
      'Jerking your body up',
      'Badan disentak ke atas',
      'Rise slowly, using your abs.',
      'Naik perlahan dengan otot perut.',
    ],
  ],
  'cable-crunch': [
    [
      'Pulling the rope with your arms',
      'Menarik tali dengan lengan',
      'Keep your hands beside your head and curl your torso.',
      'Jaga tangan di samping kepala dan tekuk badan.',
    ],
    [
      'Bending only at the hips with a flat back',
      'Hanya menekuk pinggul dengan punggung lurus',
      'Round your upper back so your ribs move towards your hips.',
      'Lengkungkan punggung atas supaya rusuk mendekati pinggul.',
    ],
  ],
  'hanging-leg-raise': [
    [
      'Lifting with your hips only',
      'Mengangkat dengan pinggul saja',
      'Tilt your pelvis up at the top, so your abs finish the movement.',
      'Angkat panggul sedikit di posisi atas supaya perut menuntaskan gerakan.',
    ],
    [
      'Letting your legs drop',
      'Kaki dijatuhkan',
      'Lower them slowly, in about two seconds.',
      'Turunkan perlahan dalam sekitar dua detik.',
    ],
  ],
  'ab-wheel-rollout': [
    [
      'Lower back sagging as you roll out',
      'Punggung bawah turun saat menggulir ke depan',
      'Tighten your abs and glutes before you start.',
      'Kencangkan perut dan bokong sebelum mulai.',
    ],
    [
      'Rolling out farther than you can control',
      'Menggulir lebih jauh dari yang bisa dikendalikan',
      'Start with short distances and go farther as you get stronger.',
      'Mulai dari jarak pendek dan tambah saat makin kuat.',
    ],
  ],
  'russian-twist': [
    [
      'Rounding your back as you lean',
      'Punggung membungkuk saat condong',
      'Lift your chest and lean back less.',
      'Angkat dada dan kurangi condongnya.',
    ],
    [
      'Rushing from side to side',
      'Berpindah sisi terlalu cepat',
      'Pause briefly on each side.',
      'Berhenti sebentar di setiap sisi.',
    ],
  ],
  plank: [HEAD_DROPPED, BREATH_HELD],
  'side-plank': [
    [
      'Rolling your chest towards the floor',
      'Dada berputar ke arah lantai',
      'Stack your shoulders and hips one above the other.',
      'Jaga bahu dan pinggul bertumpuk lurus.',
    ],
    [
      'Sinking into your lower shoulder',
      'Badan bertumpu lemas pada bahu bawah',
      'Push the floor away with your forearm.',
      'Dorong lantai dengan lengan bawah.',
    ],
  ],
  'hollow-body-hold': [
    [
      'Pushing your chin into your chest',
      'Dagu menempel ke dada',
      'Keep a small gap under your chin and look at your toes.',
      'Beri jarak kecil di bawah dagu dan lihat jari kaki.',
    ],
    BREATH_HELD,
  ],
  // Full body
  'kettlebell-swing': [
    [
      'Squatting instead of hinging at your hips',
      'Gerakan jongkok, bukan menekuk di pinggul',
      'Push your hips back and bend your knees only slightly.',
      'Dorong pinggul ke belakang dan tekuk lutut sedikit saja.',
    ],
    [
      'Leaning back at the top',
      'Badan condong ke belakang di posisi atas',
      'Finish standing straight, with your abs and glutes tight.',
      'Akhiri dengan berdiri tegak, perut dan bokong dikencangkan.',
    ],
  ],
  'power-clean': [
    [
      'Pulling with your arms too early',
      'Menarik dengan lengan terlalu cepat',
      'Keep your arms straight until your hips have extended.',
      'Jaga lengan lurus sampai pinggul sudah lurus.',
    ],
    [
      'Swinging the bar out in front of you',
      'Barbel terayun jauh ke depan',
      'Keep the bar close to your body on the way up.',
      'Jaga barbel dekat ke badan saat naik.',
    ],
  ],
  // Cardio
  running: [OVERSTRIDING, TOO_FAST],
  'treadmill-run': [
    [
      'Running too close to the console',
      'Berlari terlalu dekat ke panel',
      'Stay in the middle of the belt, so your arms can swing freely.',
      'Tetap di tengah sabuk supaya lengan bebas berayun.',
    ],
    [
      'Looking down at your feet or the screen',
      'Menunduk melihat kaki atau layar',
      'Look ahead and keep your neck relaxed.',
      'Lihat ke depan dan jaga leher tetap rileks.',
    ],
  ],
  walking: [
    [
      'Looking down at your phone',
      'Menunduk melihat ponsel',
      'Look 5–10 metres ahead.',
      'Arahkan pandangan 5–10 meter ke depan.',
    ],
    [
      'Walking too slowly to raise your heart rate',
      'Berjalan terlalu pelan sehingga detak jantung tidak naik',
      'Walk fast enough to breathe a little harder than normal.',
      'Berjalan cukup cepat sampai napas sedikit lebih berat dari biasa.',
    ],
  ],
  cycling: [
    [
      'Pushing a heavy gear at a slow pace',
      'Mengayuh pelan dengan gigi terlalu berat',
      'Shift down until your legs turn smoothly.',
      'Pindah ke gigi lebih ringan sampai kayuhan lancar.',
    ],
    SHOULDERS_TENSE,
  ],
  'stationary-bike': [
    HEAVY_PEDALLING,
    [
      'Leaning your weight on the handlebar',
      'Berat badan bertumpu pada setang',
      'Sit back and carry your weight on the saddle and pedals.',
      'Duduk lebih ke belakang dan tumpukan berat di sadel dan pedal.',
    ],
  ],
  'rowing-machine': [
    [
      'Pulling with your arms before your legs push',
      'Lengan menarik sebelum kaki mendorong',
      'Wait until your legs are almost straight before you bend your arms.',
      'Tunggu sampai kaki hampir lurus sebelum menekuk lengan.',
    ],
    [
      'Pulling the handle up to your chin',
      'Handle ditarik sampai ke dagu',
      'Pull it in a straight line to your lower ribs.',
      'Tarik lurus ke tulang rusuk bawah.',
    ],
  ],
  elliptical: [SLOUCHED, HEAVY_PEDALLING],
  'stair-climber': [
    [
      'Taking quick, shallow steps on your toes',
      'Langkah cepat dan pendek dengan ujung kaki',
      'Slow down and make each step a full one.',
      'Pelankan dan buat setiap langkah penuh.',
    ],
    SLOUCHED,
  ],
  'jump-rope': [
    [
      'Jumping too high',
      'Melompat terlalu tinggi',
      'Lift your feet only 2–3 cm off the floor.',
      'Angkat kaki hanya 2–3 cm dari lantai.',
    ],
    [
      'Arms spreading wide, so the rope gets shorter',
      'Lengan melebar sehingga tali memendek',
      'Bring your elbows back to your sides.',
      'Dekatkan lagi siku ke sisi badan.',
    ],
  ],
}

export const EXERCISE_MISTAKES: Readonly<Record<string, readonly ExerciseMistake[]>> = Object.fromEntries(
  Object.entries(ENTRIES).map(([key, rows]) => [
    key,
    rows.map(([mistakeEn, mistakeId, fixEn, fixId]) => ({
      mistake: { en: mistakeEn, id: mistakeId },
      fix: { en: fixEn, id: fixId },
    })),
  ]),
)

/** Common mistakes for a built-in exercise key; none for own exercises. */
export function mistakesFor(builtInKey: string | null): readonly ExerciseMistake[] {
  return builtInKey === null ? [] : (EXERCISE_MISTAKES[builtInKey] ?? [])
}

// Guides for the 30 built-in exercises Everkinetic has no guide for (PRD 13.18, 13.21).
//
// The steps and tips were written for MAFIT. Illustrations, where there are any:
// - Pec Deck, Hanging Leg Raise (a variant: lying): drawings by Everkinetic, and
//   Machine Shoulder Press: drawing by wger.de, all from the wger exercise database
//   (https://wger.de), licensed CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/).
//   Changes: background made transparent so the lines take the theme colour, start
//   position put first. The changed files in public/guides are shared under the same license.
// - Cable Lateral Raise, Machine Row, Bodyweight Squat: Everkinetic drawings of a similar
//   exercise, shown as a variant (see ./exerciseGuides.ts for their license).
// - The other 24: drawn with AI for MAFIT (Figma's image generator, text prompts only),
//   both positions in one picture, then split, aligned and made transparent (PRD 13.19, 13.21).
import type { MuscleGroup } from '../domain/exercises.ts'
import type { ExerciseGuide, GuideText } from './exerciseGuides.ts'
import { EVERKINETIC_ASPECT, aiImages, everkineticImages, wgerImages } from './guideImages.ts'

const s = (en: string, id: string): GuideText => ({ en, id })

type Picture = Pick<ExerciseGuide, 'imageCredit' | 'imageAspect' | 'sourceTitle' | 'variant'> & {
  images: readonly [string, string]
}

/** wger drawings, with the size of the PNG files. */
const wger = (id: number, sourceTitle: string, [width, height]: [number, number], variant = false): Picture => ({
  images: wgerImages(id),
  imageCredit: 'wger',
  imageAspect: width / height,
  sourceTitle,
  variant,
})

/** AI drawings made for MAFIT, with the size of the PNG files. */
const ai = (key: string, width: number, height: number): Picture => ({
  images: aiImages(key),
  imageCredit: 'ai',
  imageAspect: width / height,
  sourceTitle: '',
  variant: false,
})

/** An Everkinetic drawing of a similar exercise: always a variant. */
const similar = (id: string, sourceTitle: string): Picture => ({
  images: everkineticImages(id),
  imageCredit: 'everkinetic',
  imageAspect: EVERKINETIC_ASPECT,
  sourceTitle,
  variant: true,
})

const guide = (
  picture: Picture,
  secondaryMuscles: MuscleGroup[],
  steps: GuideText[],
  tips: GuideText[] = [],
): ExerciseGuide => ({
  ...picture,
  textCredit: 'mafit',
  secondaryMuscles,
  steps,
  tips,
})

const SWITCH_SIDES = s('Finish all reps, then switch sides.', 'Selesaikan semua repetisi, lalu ganti sisi.')
const HIPS_UP = s(
  'Drive through your heels to lift your hips until your body is straight from shoulders to knees.',
  'Dorong lewat tumit untuk mengangkat pinggul sampai badan lurus dari bahu hingga lutut.',
)
const TALK_TEST = s(
  'For an easy pace, you should still be able to talk in full sentences.',
  'Untuk tempo santai, kamu masih bisa berbicara dalam kalimat penuh.',
)
const SADDLE_HEIGHT = s(
  'Set the saddle so your knee is still slightly bent when the pedal is at its lowest point.',
  'Atur sadel supaya lutut masih sedikit menekuk saat pedal di titik terendah.',
)

export const MAFIT_GUIDES: Readonly<Record<string, ExerciseGuide>> = {
  'pec-deck': guide(
    wger(98, 'Butterfly', [617, 899]),
    ['shoulders'],
    [
      s(
        'Adjust the seat so the handles are at chest height, then sit with your back flat against the pad.',
        'Atur tinggi kursi supaya pegangan sejajar dada, lalu duduk dengan punggung menempel di sandaran.',
      ),
      s(
        'Grip the handles, or rest your forearms on the pads, with your elbows slightly bent.',
        'Pegang pegangan, atau tempelkan lengan bawah di bantalan, dengan siku sedikit ditekuk.',
      ),
      s(
        'Bring the handles together in front of your chest and squeeze your chest.',
        'Satukan pegangan di depan dada sambil mengencangkan otot dada.',
      ),
      s(
        'Pause, then slowly let your arms open until you feel a stretch across your chest.',
        'Tahan sebentar, lalu buka lengan perlahan sampai dada terasa meregang.',
      ),
    ],
    [s('Keep your back against the pad and do not let the weights slam.', 'Jaga punggung tetap menempel dan jangan biarkan beban terbanting.')],
  ),
  'machine-shoulder-press': guide(
    wger(53, 'Shoulder Press, on Machine', [607, 887]),
    ['triceps'],
    [
      s(
        'Adjust the seat so the handles are at about shoulder height. Sit with your back flat against the pad.',
        'Atur kursi supaya pegangan kira-kira setinggi bahu. Duduk dengan punggung menempel di sandaran.',
      ),
      s('Grip the handles with your palms facing forward.', 'Pegang pegangan dengan telapak menghadap ke depan.'),
      s(
        'Press the handles up until your arms are extended, without locking your elbows.',
        'Dorong pegangan ke atas sampai lengan lurus, tanpa mengunci siku.',
      ),
      s('Lower the handles slowly back to shoulder height.', 'Turunkan pegangan perlahan kembali setinggi bahu.'),
    ],
    [s('Keep your lower back against the pad; do not arch it.', 'Jaga punggung bawah tetap menempel di sandaran; jangan melengkung.')],
  ),
  'hanging-leg-raise': guide(
    wger(125, 'Leg Raises, Lying', [800, 675], true),
    ['forearms'],
    [
      s(
        'Hang from a pull-up bar with an overhand grip, arms straight and legs together.',
        'Bergantung di palang pull-up dengan pegangan overhand, lengan lurus dan kaki rapat.',
      ),
      s(
        'Brace your abs and raise your legs in front of you until they are at least parallel to the floor.',
        'Kencangkan perut dan angkat kaki ke depan sampai minimal sejajar lantai.',
      ),
      s(
        'Pause, then lower your legs slowly back to the starting position.',
        'Tahan sebentar, lalu turunkan kaki perlahan ke posisi awal.',
      ),
    ],
    [s('Do not swing. Bend your knees to make it easier.', 'Jangan mengayun. Tekuk lutut untuk versi yang lebih ringan.')],
  ),
  'cable-lateral-raise': guide(
    similar('0018', 'Lateral Dumbbell Raises'),
    ['forearms'],
    [
      s(
        'Stand side-on to a low pulley and hold the handle in the hand farther from the machine.',
        'Berdiri menyamping dari pulley rendah dan pegang handle dengan tangan yang jauh dari mesin.',
      ),
      s(
        'With a slight bend in your elbow, raise your arm out to the side until it is at shoulder height.',
        'Dengan siku sedikit ditekuk, angkat lengan ke samping sampai setinggi bahu.',
      ),
      s('Pause, then lower your arm slowly.', 'Tahan sebentar, lalu turunkan lengan perlahan.'),
      SWITCH_SIDES,
    ],
    [s('Keep your body still; do not lean away to lift the weight.', 'Jaga badan tetap diam; jangan memiringkan badan untuk mengangkat beban.')],
  ),
  'machine-row': guide(
    similar('0025', 'Seated Cable Rows'),
    ['biceps'],
    [
      s(
        'Adjust the seat so the handles are at chest height and rest your chest against the pad.',
        'Atur kursi supaya pegangan setinggi dada dan tempelkan dada di bantalan.',
      ),
      s('Grip the handles with your arms extended.', 'Pegang pegangan dengan lengan lurus.'),
      s(
        'Pull the handles towards your body, squeezing your shoulder blades together.',
        'Tarik pegangan ke arah badan sambil merapatkan tulang belikat.',
      ),
      s('Pause, then slowly extend your arms.', 'Tahan sebentar, lalu luruskan lengan perlahan.'),
    ],
    [s('Keep your chest on the pad and lead with your elbows.', 'Jaga dada tetap menempel di bantalan dan tarik dengan siku.')],
  ),
  'bodyweight-squat': guide(
    similar('0130', 'Squats using Dumbbells'),
    ['glutes', 'hamstrings'],
    [
      s(
        'Stand with your feet shoulder width apart, toes pointing slightly out.',
        'Berdiri dengan kaki selebar bahu, ujung kaki sedikit menghadap keluar.',
      ),
      s(
        'Push your hips back and bend your knees to lower yourself, keeping your chest up.',
        'Dorong pinggul ke belakang dan tekuk lutut untuk turun, dada tetap tegak.',
      ),
      s('Go down until your thighs are at least parallel to the floor.', 'Turun sampai paha minimal sejajar lantai.'),
      s('Push through your heels to stand back up.', 'Dorong lewat tumit untuk kembali berdiri.'),
    ],
    [
      s(
        'Keep your knees in line with your toes and your heels on the floor.',
        'Jaga lutut searah ujung kaki dan tumit tetap menempel di lantai.',
      ),
    ],
  ),
  'one-arm-dumbbell-row': guide(
    ai('one-arm-dumbbell-row', 658, 635),
    ['biceps'],
    [
      s(
        'Place one knee and the hand on the same side on a flat bench, with your back flat and parallel to the floor.',
        'Letakkan satu lutut dan tangan di sisi yang sama di atas bench datar, punggung lurus sejajar lantai.',
      ),
      s(
        'Hold a dumbbell in the other hand, arm hanging straight down.',
        'Pegang dumbel dengan tangan lainnya, lengan menggantung lurus ke bawah.',
      ),
      s(
        'Pull the dumbbell up towards your hip, keeping your elbow close to your body.',
        'Tarik dumbel ke arah pinggul, siku tetap dekat ke badan.',
      ),
      s('Lower the dumbbell slowly.', 'Turunkan dumbel perlahan.'),
      SWITCH_SIDES,
    ],
    [s('Do not twist your body to lift the weight.', 'Jangan memutar badan untuk mengangkat beban.')],
  ),
  'arnold-press': guide(
    ai('arnold-press', 347, 760),
    ['triceps'],
    [
      s(
        'Sit on a bench with back support, holding dumbbells in front of your shoulders with your palms facing you.',
        'Duduk di bench bersandaran, pegang dumbel di depan bahu dengan telapak menghadap ke badan.',
      ),
      s(
        'Press the dumbbells up while turning your palms to face forward.',
        'Dorong dumbel ke atas sambil memutar telapak hingga menghadap ke depan.',
      ),
      s(
        'Stop when your arms are extended overhead, without locking your elbows.',
        'Berhenti saat lengan lurus di atas kepala, tanpa mengunci siku.',
      ),
      s(
        'Lower the dumbbells while turning your palms back to the starting position.',
        'Turunkan dumbel sambil memutar telapak kembali ke posisi awal.',
      ),
    ],
    [s('Move smoothly and do not arch your lower back.', 'Bergerak mulus dan jangan melengkungkan punggung bawah.')],
  ),
  'face-pull': guide(
    ai('face-pull', 635, 760),
    ['back'],
    [
      s(
        'Attach a rope to a cable at about face height.',
        'Pasang tali (rope) di kabel kira-kira setinggi wajah.',
      ),
      s(
        'Hold the rope with both hands, palms facing each other, and step back until your arms are straight.',
        'Pegang tali dengan kedua tangan, telapak saling berhadapan, lalu mundur sampai lengan lurus.',
      ),
      s(
        'Pull the rope towards your face, spreading the ends apart and driving your elbows out and back.',
        'Tarik tali ke arah wajah sambil membuka kedua ujungnya dan menarik siku ke samping belakang.',
      ),
      s('Pause, then return slowly.', 'Tahan sebentar, lalu kembali perlahan.'),
    ],
    [s('Use a light weight and keep your upper arms at shoulder height.', 'Pakai beban ringan dan jaga lengan atas setinggi bahu.')],
  ),
  'wrist-curl': guide(
    ai('wrist-curl', 610, 760),
    [],
    [
      s(
        'Sit on a bench holding a dumbbell, with your forearm resting on your thigh, palm up and wrist just past your knee.',
        'Duduk di bench memegang dumbel, lengan bawah bertumpu di paha, telapak menghadap ke atas, dan pergelangan sedikit melewati lutut.',
      ),
      s('Let the dumbbell lower by bending your wrist down.', 'Turunkan dumbel dengan menekuk pergelangan ke bawah.'),
      s(
        'Curl your wrist up as far as you can, keeping your forearm on your thigh.',
        'Tekuk pergelangan ke atas sejauh mungkin, lengan bawah tetap di paha.',
      ),
      s('Lower the dumbbell slowly.', 'Turunkan dumbel perlahan.'),
      SWITCH_SIDES,
    ],
    [s('Only your wrist moves.', 'Hanya pergelangan yang bergerak.')],
  ),
  'bulgarian-split-squat': guide(
    ai('bulgarian-split-squat', 593, 760),
    ['glutes', 'hamstrings'],
    [
      s(
        'Stand about a stride in front of a bench, holding dumbbells at your sides, and rest the top of your back foot on the bench.',
        'Berdiri sekitar satu langkah di depan bench, pegang dumbel di samping badan, dan letakkan punggung kaki belakang di atas bench.',
      ),
      s(
        'Bend your front knee to lower yourself until your front thigh is about parallel to the floor.',
        'Tekuk lutut depan untuk turun sampai paha depan kira-kira sejajar lantai.',
      ),
      s('Push through your front heel to stand back up.', 'Dorong lewat tumit kaki depan untuk kembali naik.'),
      s('Finish all reps, then switch legs.', 'Selesaikan semua repetisi, lalu ganti kaki.'),
    ],
    [
      s(
        'Keep your body upright and your front knee in line with your toes.',
        'Jaga badan tetap tegak dan lutut depan searah ujung kaki.',
      ),
    ],
  ),
  'hip-thrust': guide(
    ai('hip-thrust', 764, 456),
    ['hamstrings', 'quads'],
    [
      s(
        'Sit on the floor with your upper back against a bench and a padded barbell across your hips.',
        'Duduk di lantai dengan punggung atas bersandar di bench dan barbel berbantal di atas pinggul.',
      ),
      s(
        'Bend your knees and place your feet flat on the floor, about hip width apart.',
        'Tekuk lutut dan tapakkan kaki di lantai, kira-kira selebar pinggul.',
      ),
      HIPS_UP,
      s('Squeeze your glutes at the top, then lower your hips slowly.', 'Kencangkan bokong di atas, lalu turunkan pinggul perlahan.'),
    ],
    [
      s(
        'Keep your chin tucked and do not overarch your lower back at the top.',
        'Tarik dagu sedikit dan jangan melengkungkan punggung bawah berlebihan di atas.',
      ),
    ],
  ),
  'glute-bridge': guide(
    ai('glute-bridge', 736, 322),
    ['hamstrings'],
    [
      s(
        'Lie on your back with your knees bent and your feet flat on the floor, hip width apart.',
        'Berbaring telentang dengan lutut ditekuk dan telapak kaki di lantai selebar pinggul.',
      ),
      s('Rest your arms by your sides.', 'Letakkan lengan di samping badan.'),
      HIPS_UP,
      s('Squeeze your glutes, then lower your hips slowly.', 'Kencangkan bokong, lalu turunkan pinggul perlahan.'),
    ],
    [s('Push through your heels, not your toes.', 'Dorong lewat tumit, bukan ujung kaki.')],
  ),
  'russian-twist': guide(
    ai('russian-twist', 691, 760),
    [],
    [
      s(
        'Sit on the floor with your knees bent and your heels on the floor, or lifted for a harder version.',
        'Duduk di lantai dengan lutut ditekuk dan tumit di lantai, atau diangkat untuk versi yang lebih berat.',
      ),
      s(
        'Lean back slightly with a straight back and hold your hands together in front of your chest.',
        'Condongkan badan sedikit ke belakang dengan punggung lurus, dan satukan kedua tangan di depan dada.',
      ),
      s('Turn your upper body to one side, then to the other.', 'Putar badan atas ke satu sisi, lalu ke sisi lainnya.'),
      s('Keep alternating sides with control.', 'Terus bergantian sisi dengan terkontrol.'),
    ],
    [s('Turn from your torso, not just your arms.', 'Putar dari badan, bukan hanya lengan.')],
  ),
  'kettlebell-swing': guide(
    ai('kettlebell-swing', 531, 760),
    ['glutes', 'hamstrings', 'core'],
    [
      s(
        'Stand with your feet a little wider than shoulder width, with the kettlebell on the floor in front of you.',
        'Berdiri dengan kaki sedikit lebih lebar dari bahu, kettlebell di lantai di depanmu.',
      ),
      s(
        'Hinge at your hips, grip the handle with both hands and swing the kettlebell back between your legs.',
        'Tekuk di pinggul, pegang handle dengan kedua tangan, lalu ayunkan kettlebell ke belakang di antara kaki.',
      ),
      s(
        'Drive your hips forward hard to swing the kettlebell up to chest height, arms straight.',
        'Dorong pinggul ke depan dengan kuat untuk mengayunkan kettlebell sampai setinggi dada, lengan lurus.',
      ),
      s(
        'Let it swing back down between your legs and go straight into the next rep.',
        'Biarkan kettlebell turun kembali di antara kaki dan langsung lanjut ke repetisi berikutnya.',
      ),
    ],
    [
      s(
        'The power comes from your hips, not your arms. Keep your back flat.',
        'Tenaga berasal dari pinggul, bukan lengan. Jaga punggung tetap lurus.',
      ),
    ],
  ),
  'power-clean': guide(
    ai('power-clean', 600, 760),
    ['quads', 'glutes', 'back'],
    [
      s(
        'Stand with your feet hip width apart and the barbell over the middle of your feet. Grip it just outside your knees.',
        'Berdiri dengan kaki selebar pinggul dan barbel di atas bagian tengah telapak kaki. Pegang sedikit di luar lutut.',
      ),
      s(
        'With a flat back, lift the bar by straightening your legs, keeping it close to your body.',
        'Dengan punggung lurus, angkat barbel dengan meluruskan kaki, barbel tetap dekat ke badan.',
      ),
      s(
        'When the bar passes your knees, jump: extend your hips fast and shrug your shoulders.',
        'Saat barbel melewati lutut, lompat: luruskan pinggul dengan cepat dan angkat bahu.',
      ),
      s(
        'Pull yourself under the bar and catch it on the front of your shoulders, elbows forward and knees slightly bent.',
        'Masuk ke bawah barbel dan tangkap di depan bahu, siku ke depan dan lutut sedikit ditekuk.',
      ),
      s('Stand up fully, then lower the bar with control.', 'Berdiri tegak, lalu turunkan barbel dengan terkontrol.'),
    ],
    [
      s(
        'This is a technical lift: learn it with a light weight, ideally with a coach.',
        'Ini gerakan teknis: pelajari dengan beban ringan, sebaiknya didampingi pelatih.',
      ),
    ],
  ),
  // Timed and cardio exercises (PRD 13.21).
  plank: guide(
    ai('plank', 716, 276),
    ['shoulders', 'glutes'],
    [
      s(
        'Kneel and place your forearms on the floor, elbows under your shoulders.',
        'Berlutut dan letakkan lengan bawah di lantai, siku di bawah bahu.',
      ),
      s(
        'Lift your knees and straighten your legs, so your body is one straight line from head to heels.',
        'Angkat lutut dan luruskan kaki sampai badan membentuk satu garis lurus dari kepala hingga tumit.',
      ),
      s(
        'Tighten your abs and glutes, and hold while breathing normally.',
        'Kencangkan perut dan bokong, lalu tahan sambil bernapas seperti biasa.',
      ),
    ],
    [
      s(
        'Stop the set when your hips start to sag or rise.',
        'Akhiri set saat pinggul mulai turun atau terangkat.',
      ),
    ],
  ),
  'side-plank': guide(
    ai('side-plank', 729, 368),
    ['shoulders', 'glutes'],
    [
      s(
        'Lie on your side with your legs straight and feet stacked, propped on your forearm with your elbow under your shoulder.',
        'Berbaring menyamping dengan kaki lurus dan bertumpuk, bertumpu pada lengan bawah dengan siku di bawah bahu.',
      ),
      s(
        'Lift your hips until your body is straight from head to feet, and hold.',
        'Angkat pinggul sampai badan lurus dari kepala hingga kaki, lalu tahan.',
      ),
      s('Lower your hips with control, then switch sides.', 'Turunkan pinggul dengan terkontrol, lalu ganti sisi.'),
    ],
    [s('Easier: bend your knees and rest on the lower one.', 'Lebih mudah: tekuk lutut dan bertumpu pada lutut bawah.')],
  ),
  'hollow-body-hold': guide(
    ai('hollow-body-hold', 738, 218),
    ['quads'],
    [
      s(
        'Lie on your back with your legs straight and your arms overhead.',
        'Berbaring telentang dengan kaki lurus dan lengan lurus ke atas kepala.',
      ),
      s('Press your lower back into the floor.', 'Tekan punggung bawah ke lantai.'),
      s(
        'Lift your head, shoulders, arms and legs slightly off the floor, and hold.',
        'Angkat kepala, bahu, lengan, dan kaki sedikit dari lantai, lalu tahan.',
      ),
    ],
    [
      s(
        'If your lower back comes off the floor, raise your legs higher or bend your knees.',
        'Kalau punggung bawah terangkat dari lantai, naikkan kaki lebih tinggi atau tekuk lutut.',
      ),
    ],
  ),
  'dead-hang': guide(
    ai('dead-hang', 374, 760),
    ['back', 'shoulders'],
    [
      s(
        'Stand on a box under a pull-up bar and grip the bar shoulder width apart, palms facing forward.',
        'Berdiri di atas kotak di bawah palang pull-up dan pegang palang selebar bahu, telapak menghadap ke depan.',
      ),
      s(
        'Take your feet off the box and hang with your arms straight.',
        'Lepaskan kaki dari kotak dan gantungkan badan dengan lengan lurus.',
      ),
      s('Hold while breathing normally, without swinging.', 'Tahan sambil bernapas seperti biasa, tanpa berayun.'),
      s('Step back onto the box to finish.', 'Pijak kotak lagi untuk selesai.'),
    ],
    [
      s(
        'Step down before your grip gives out, rather than dropping off the bar.',
        'Turun sebelum peganganmu lepas, jangan menjatuhkan diri dari palang.',
      ),
    ],
  ),
  'wall-sit': guide(
    ai('wall-sit', 383, 760),
    ['glutes'],
    [
      s(
        'Lean your back against a wall with your feet shoulder width apart, about two foot lengths in front of it.',
        'Sandarkan punggung ke dinding dengan kaki selebar bahu, sekitar dua panjang telapak kaki di depan dinding.',
      ),
      s(
        'Slide down until your thighs are parallel to the floor and your knees are above your ankles.',
        'Turun perlahan sampai paha sejajar lantai dan lutut berada di atas pergelangan kaki.',
      ),
      s('Hold with your whole back against the wall.', 'Tahan dengan seluruh punggung menempel di dinding.'),
      s('Slide back up to finish.', 'Dorong badan kembali ke atas untuk selesai.'),
    ],
    [
      s('Do not push on your thighs with your hands.', 'Jangan menekan paha dengan tangan.'),
      s('Easier: do not slide down as far.', 'Lebih mudah: turun tidak terlalu rendah.'),
    ],
  ),
  running: guide(
    ai('running', 527, 760),
    ['quads', 'hamstrings', 'glutes', 'calves'],
    [
      s('Start with a few minutes of easy walking or jogging.', 'Mulai dengan jalan atau joging santai beberapa menit.'),
      s(
        'Run tall: look ahead, relax your shoulders and lean forward slightly from your ankles.',
        'Berlari dengan badan tegak: pandangan ke depan, bahu rileks, dan sedikit condong ke depan dari pergelangan kaki.',
      ),
      s(
        'Take short, quick steps, with your foot landing close to under your body.',
        'Ambil langkah pendek dan cepat, dengan kaki mendarat dekat di bawah badan.',
      ),
      s(
        'Bend your elbows about 90 degrees and swing your arms forward and back.',
        'Tekuk siku sekitar 90 derajat dan ayunkan lengan ke depan dan ke belakang.',
      ),
      s('Slow to a walk for the last few minutes.', 'Pelankan menjadi jalan di beberapa menit terakhir.'),
    ],
    [TALK_TEST],
  ),
  'treadmill-run': guide(
    ai('treadmill-run', 710, 760),
    ['quads', 'hamstrings', 'glutes', 'calves'],
    [
      s(
        'Attach the safety clip and stand with your feet on the side rails.',
        'Pasang klip pengaman dan berdiri dengan kaki di sisi kiri dan kanan sabuk.',
      ),
      s(
        'Start the belt slowly, step on and walk for a few minutes.',
        'Jalankan sabuk dengan pelan, naik, lalu berjalan beberapa menit.',
      ),
      s(
        'Raise the speed and run in the middle of the belt, looking ahead.',
        'Naikkan kecepatan dan berlari di tengah sabuk, pandangan ke depan.',
      ),
      s(
        'Lower the speed to a walk, and step off only after the belt stops.',
        'Turunkan kecepatan sampai berjalan, dan turun hanya setelah sabuk berhenti.',
      ),
    ],
    [s('Do not hold the handrails while you run.', 'Jangan berpegangan pada pegangan saat berlari.'), TALK_TEST],
  ),
  walking: guide(
    ai('walking', 444, 760),
    ['calves', 'glutes', 'hamstrings'],
    [
      s('Stand tall, look ahead and relax your shoulders.', 'Berdiri tegak, pandangan ke depan, dan bahu rileks.'),
      s(
        'Land on your heel, roll through your foot and push off with your toes.',
        'Mendarat dengan tumit, gulirkan telapak kaki, lalu dorong dengan jari kaki.',
      ),
      s(
        'Swing your arms naturally, opposite to your legs.',
        'Ayunkan lengan secara alami, berlawanan dengan kaki.',
      ),
    ],
    [
      s(
        'To go faster, take quicker steps rather than longer ones.',
        'Untuk lebih cepat, percepat langkah, bukan memperpanjangnya.',
      ),
    ],
  ),
  cycling: guide(
    ai('cycling', 705, 685),
    ['quads', 'hamstrings', 'glutes', 'calves'],
    [
      SADDLE_HEIGHT,
      s(
        'Lean forward from your hips with your elbows slightly bent and your shoulders relaxed.',
        'Condongkan badan dari pinggul dengan siku sedikit ditekuk dan bahu rileks.',
      ),
      s(
        'Pedal in smooth circles with the ball of your foot on the pedal.',
        'Kayuh dengan putaran yang halus, bagian depan telapak kaki di atas pedal.',
      ),
      s(
        'Shift to a lighter gear before a climb, so you keep pedalling smoothly.',
        'Pindah ke gigi yang lebih ringan sebelum tanjakan supaya kayuhan tetap lancar.',
      ),
    ],
    [s('Wear a helmet and check your brakes before you ride.', 'Pakai helm dan periksa rem sebelum bersepeda.')],
  ),
  'stationary-bike': guide(
    ai('stationary-bike', 402, 760),
    ['quads', 'hamstrings', 'glutes', 'calves'],
    [
      SADDLE_HEIGHT,
      s(
        'Sit tall with your hands resting lightly on the handlebar.',
        'Duduk tegak dengan tangan memegang setang dengan ringan.',
      ),
      s('Pedal easily for a few minutes to warm up.', 'Kayuh dengan ringan beberapa menit untuk pemanasan.'),
      s(
        'Raise the resistance to your working level and keep a steady rhythm.',
        'Naikkan beban kayuhan ke tingkat latihanmu dan jaga irama tetap stabil.',
      ),
      s('Lower the resistance for the last few minutes.', 'Turunkan beban kayuhan di beberapa menit terakhir.'),
    ],
    [
      s(
        'If your hips rock from side to side, lower the saddle a little.',
        'Kalau pinggul bergoyang ke kiri dan kanan, turunkan sadel sedikit.',
      ),
    ],
  ),
  'rowing-machine': guide(
    ai('rowing-machine', 756, 431),
    ['back', 'quads', 'hamstrings', 'glutes', 'biceps'],
    [
      s(
        'Strap your feet in, hold the handle with straight arms and slide forward until your shins are vertical.',
        'Kencangkan tali kaki, pegang handle dengan lengan lurus, lalu geser ke depan sampai tulang kering tegak.',
      ),
      s('Push with your legs first, arms still straight.', 'Dorong dengan kaki lebih dulu, lengan tetap lurus.'),
      s(
        'When your legs are almost straight, lean back slightly and pull the handle to your lower ribs.',
        'Saat kaki hampir lurus, condongkan badan sedikit ke belakang dan tarik handle ke tulang rusuk bawah.',
      ),
      s(
        'Return in reverse order: arms, then torso, then knees.',
        'Kembali dengan urutan terbalik: lengan, badan, lalu lutut.',
      ),
    ],
    [
      s('Keep your back straight; do not round it as you slide forward.', 'Jaga punggung tetap lurus; jangan membungkuk saat bergeser ke depan.'),
      s('Take about twice as long to return as to push.', 'Kembali sekitar dua kali lebih lama daripada mendorong.'),
    ],
  ),
  elliptical: guide(
    ai('elliptical', 630, 760),
    ['quads', 'glutes', 'hamstrings'],
    [
      s(
        'Step onto the pedals one foot at a time and hold the moving handles.',
        'Naik ke pedal satu kaki bergantian dan pegang handle yang bergerak.',
      ),
      s(
        'Stand tall and push the pedals forward and down in a smooth, round movement.',
        'Berdiri tegak dan dorong pedal ke depan dan ke bawah dengan gerakan memutar yang halus.',
      ),
      s('Push and pull the handles along with your legs.', 'Dorong dan tarik handle seirama dengan kaki.'),
      s(
        'Slow down and wait until the pedals stop before you step off.',
        'Pelankan dan tunggu sampai pedal berhenti sebelum turun.',
      ),
    ],
    [
      s(
        'Keep your whole foot on the pedal and do not lean on the handles.',
        'Jaga seluruh telapak kaki di pedal dan jangan bersandar pada handle.',
      ),
    ],
  ),
  'stair-climber': guide(
    ai('stair-climber', 436, 760),
    ['quads', 'glutes', 'calves'],
    [
      s(
        'Hold the rail, step onto the stairs and start at a slow speed.',
        'Pegang pegangan, naik ke anak tangga, dan mulai dengan kecepatan pelan.',
      ),
      s(
        'Place your whole foot on each step and push through your heel.',
        'Letakkan seluruh telapak kaki di setiap anak tangga dan dorong lewat tumit.',
      ),
      s(
        'Stay upright, with your hands resting only lightly on the rail.',
        'Jaga badan tetap tegak, tangan hanya menyentuh pegangan dengan ringan.',
      ),
      s('Slow the machine down and stop it before you step off.', 'Pelankan dan hentikan mesin sebelum turun.'),
    ],
    [
      s(
        'If you have to lean on the rail, lower the speed.',
        'Kalau kamu harus bersandar pada pegangan, turunkan kecepatannya.',
      ),
    ],
  ),
  'jump-rope': guide(
    ai('jump-rope', 354, 760),
    ['calves', 'shoulders', 'forearms'],
    [
      s(
        'Hold the handles at hip height with your elbows close to your sides and the rope behind you.',
        'Pegang handle setinggi pinggul, siku dekat ke badan, dan tali di belakangmu.',
      ),
      s('Turn the rope with your wrists, not your arms.', 'Putar tali dengan pergelangan tangan, bukan lengan.'),
      s(
        'Jump just high enough for the rope to pass under your feet.',
        'Lompat secukupnya supaya tali lewat di bawah kaki.',
      ),
      s(
        'Land softly on the balls of your feet with your knees slightly bent.',
        'Mendarat dengan lembut di bagian depan telapak kaki, lutut sedikit ditekuk.',
      ),
    ],
    [
      s(
        'Rope length: stand on the middle of the rope; the handles should reach about your armpits.',
        'Panjang tali: injak bagian tengah tali; handle sebaiknya sampai sekitar ketiak.',
      ),
    ],
  ),
}

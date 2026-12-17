// File names of the guide illustrations in public/guides. Position 1 (the start) comes first.

/** Everkinetic's two drawings of an exercise, by id_num (SVG). */
export const everkineticImages = (id: string): [string, string] => [`/guides/ek-${id}-1.svg`, `/guides/ek-${id}-2.svg`]

/** The frame the Everkinetic drawings were made for (width / height). */
export const EVERKINETIC_ASPECT = 216 / 300

/** Two drawings from the wger exercise database, by wger exercise id (PNG with transparent background). */
export const wgerImages = (id: number): [string, string] => [`/guides/wger-${id}-1.png`, `/guides/wger-${id}-2.png`]

/** Two drawings made with AI for MAFIT, by built-in exercise key (PNG with transparent background). */
export const aiImages = (key: string): [string, string] => [`/guides/ai-${key}-1.png`, `/guides/ai-${key}-2.png`]

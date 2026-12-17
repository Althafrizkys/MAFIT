// File names of the guide illustrations in public/guides. Position 1 (the start) comes first.

/** Everkinetic's two drawings of an exercise, by id_num (SVG). */
export const everkineticImages = (id: string): [string, string] => [`/guides/ek-${id}-1.svg`, `/guides/ek-${id}-2.svg`]

/** Two drawings from the wger exercise database, by wger exercise id (PNG with transparent background). */
export const wgerImages = (id: number): [string, string] => [`/guides/wger-${id}-1.png`, `/guides/wger-${id}-2.png`]

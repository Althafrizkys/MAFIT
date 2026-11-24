// Prepares Everkinetic exercise illustrations for MAFIT (docs/phase-5-plan.md, I3 and I9).
//
// Source: https://github.com/everkinetic/data (dist/svg), by Everkinetic / Greg Priday,
// licensed CC BY-SA 4.0. Each source SVG has two filled layers: a light one (background
// and white areas) and a dark one (the drawing's lines). This script keeps only the dark
// layer, so the app can colour the lines with the theme through a CSS mask. That is a
// change to the work, credited on Profile › Credits.
//
// Usage (Node, no dependencies):
//   node scripts/everkinetic/prepare.mjs <folder with NNNN-relaxation.svg / NNNN-tension.svg> public/guides
// Output: ek-NNNN-1.svg (relaxation, the first position) and ek-NNNN-2.svg (tension).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [sourceDir, outDir] = process.argv.slice(2)
if (!sourceDir || !outDir) {
  console.error('Usage: node prepare.mjs <sourceDir> <outDir>')
  process.exit(1)
}

const NOTICE =
  '<!-- Everkinetic (Greg Priday), https://github.com/everkinetic/data, CC BY-SA 4.0 ' +
  '(https://creativecommons.org/licenses/by-sa/4.0/). Modified for MAFIT: background layer removed. -->'

/** Relative brightness of a #rgb / #rrggbb colour, 0 (black) to 1 (white). */
function brightness(hex) {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
  return 0.299 * r + 0.587 * g + 0.114 * b
}

function prepare(svg, file) {
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1]
  const groups = [...svg.matchAll(/<g fill="(#[0-9a-fA-F]{3,6})">([\s\S]*?)<\/g>/g)]
  if (!viewBox || groups.length !== 2) throw new Error(`${file}: unexpected structure`)
  const dark = groups.reduce((a, b) => (brightness(a[1]) <= brightness(b[1]) ? a : b))
  if (brightness(dark[1]) > 0.5) throw new Error(`${file}: no dark layer`)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${NOTICE}<g>${dark[2].trim()}</g></svg>\n`
}

mkdirSync(outDir, { recursive: true })
let count = 0
for (const file of readdirSync(sourceDir).sort()) {
  const match = file.match(/^(\d{4})-(relaxation|tension)\.svg$/)
  if (!match) continue
  const out = `ek-${match[1]}-${match[2] === 'relaxation' ? 1 : 2}.svg`
  writeFileSync(join(outDir, out), prepare(readFileSync(join(sourceDir, file), 'utf8'), file))
  count += 1
}
console.log(`Prepared ${count} files in ${outDir}`)

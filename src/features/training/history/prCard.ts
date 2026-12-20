// Draws the records of one workout as a picture to share (PRD 13.30). The fixed dark brand
// colours are used in both themes, so a shared picture always looks the same.

const WIDTH = 1080
/** 4:5, the tallest picture a social feed shows whole; a short list gets a square one. */
const MAX_HEIGHT = 1350
const MIN_HEIGHT = 1080
const MARGIN = 88
const COLOR = { base: '#111315', surface: '#1B1F20', accent: '#C5F36A', text: '#F2F3EF', muted: '#9AA19B' }
const FONT = "system-ui, 'Segoe UI', Roboto, sans-serif"

export type PrCardData = {
  heading: string
  /** "Push · 21 Dec 2026" */
  subtitle: string
  exercises: { name: string; records: { label: string; value: string }[] }[]
  /** "more records", shown with a number when not everything fits. */
  moreLabel: string
}

const BLOCK_PADDING = 36
const NAME_HEIGHT = 62
const RECORD_HEIGHT = 58
const BLOCK_GAP = 24
const LIST_TOP = 430
const FOOTER = 150
const LIST_BOTTOM = MAX_HEIGHT - FOOTER

const blockHeight = (records: number) => BLOCK_PADDING * 2 + NAME_HEIGHT + records * RECORD_HEIGHT - 12

/** How many exercises fit on the card. */
export function exercisesThatFit(exercises: PrCardData['exercises']): number {
  let y = LIST_TOP
  let count = 0
  for (const { records } of exercises) {
    y += blockHeight(records.length)
    if (y > LIST_BOTTOM) break
    count += 1
    y += BLOCK_GAP
  }
  return count
}

/** The text, cut with "…" when it is wider than `max`. */
function fit(context: CanvasRenderingContext2D, text: string, max: number): string {
  if (context.measureText(text).width <= max) return text
  let end = text.length
  while (end > 1 && context.measureText(`${text.slice(0, end).trimEnd()}…`).width > max) end -= 1
  return `${text.slice(0, end).trimEnd()}…`
}

export async function drawPrCard(data: PrCardData): Promise<Blob> {
  const shown = data.exercises.slice(0, exercisesThatFit(data.exercises))
  const hidden = data.exercises.slice(shown.length).reduce((sum, exercise) => sum + exercise.records.length, 0)
  const listHeight = shown.reduce((sum, { records }) => sum + blockHeight(records.length) + BLOCK_GAP, -BLOCK_GAP)
  const height =
    hidden > 0 ? MAX_HEIGHT : Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, LIST_TOP + listHeight + MARGIN))

  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is not available.')
  const inner = WIDTH - MARGIN * 2

  context.fillStyle = COLOR.base
  context.fillRect(0, 0, WIDTH, height)
  const glow = context.createRadialGradient(WIDTH * 0.95, 0, 0, WIDTH * 0.95, 0, 760)
  glow.addColorStop(0, 'rgb(197 243 106 / 0.28)')
  glow.addColorStop(1, 'rgb(197 243 106 / 0)')
  context.fillStyle = glow
  context.fillRect(0, 0, WIDTH, height)

  const text = (value: string, x: number, y: number, size: number, weight: number, color: string, max = inner) => {
    context.font = `${weight} ${size}px ${FONT}`
    context.fillStyle = color
    context.fillText(fit(context, value, max), x, y)
  }

  text('MAFIT', MARGIN, 140, 44, 800, COLOR.accent)
  text(data.heading, MARGIN, 270, 104, 800, COLOR.text)
  text(data.subtitle, MARGIN, 344, 42, 500, COLOR.muted)

  let y = LIST_TOP
  for (const { name, records } of shown) {
    const block = blockHeight(records.length)
    context.fillStyle = COLOR.surface
    context.beginPath()
    context.roundRect(MARGIN, y, inner, block, 40)
    context.fill()
    const left = MARGIN + BLOCK_PADDING
    const right = WIDTH - MARGIN - BLOCK_PADDING
    let line = y + BLOCK_PADDING + 42
    text(name, left, line, 46, 700, COLOR.text, right - left)
    line += NAME_HEIGHT
    for (const record of records) {
      context.font = `800 42px ${FONT}`
      const valueWidth = context.measureText(record.value).width
      text(record.value, right - valueWidth, line, 42, 800, COLOR.accent)
      text(record.label, left, line, 38, 500, COLOR.muted, right - left - valueWidth - 32)
      line += RECORD_HEIGHT
    }
    y += block + BLOCK_GAP
  }

  if (hidden > 0) text(`+${hidden} ${data.moreLabel}`, MARGIN, height - 88, 40, 600, COLOR.muted)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not make the picture.'))), 'image/png')
  })
}

import { useState } from 'react'
import type { MouseEvent } from 'react'
import { niceTicks } from '../../domain/chart.ts'
import { t } from '../../i18n/index.ts'

// Hand-built SVG line chart (docs/phase-4-plan.md, Q1 and decision K). Colors come from
// the theme tokens, and the caller always shows the key numbers as text as well.

export type ChartPoint = {
  x: number
  y: number
  /** Shown above the chart when the point is tapped, e.g. "Mon, 23 Nov 2026 · 71.5 kg". */
  label: string
}

export type ChartSeries = {
  id: string
  /** 'line': a connected trend line. 'dots': separate points. */
  kind: 'line' | 'dots'
  points: ChartPoint[]
}

const W = 320
const H = 176
const PAD = { left: 38, right: 10, top: 10, bottom: 24 }

export function LineChart({
  series,
  xMin,
  xMax,
  xLabels,
  formatTick,
  ariaLabel,
}: {
  series: ChartSeries[]
  xMin: number
  xMax: number
  /** Text under the left and right ends of the x axis. */
  xLabels: [string, string]
  formatTick: (value: number) => string
  ariaLabel: string
}) {
  const [selected, setSelected] = useState<ChartPoint | null>(null)

  const all = series.flatMap((s) => s.points)
  const ticks = niceTicks(Math.min(...all.map((p) => p.y)), Math.max(...all.map((p) => p.y)))
  if (all.length === 0 || ticks.length < 2) return null
  const yMin = ticks[0]!
  const yMax = ticks.at(-1)!

  const plotW = W - PAD.left - PAD.right
  const plotH = H - PAD.top - PAD.bottom
  const sx = (x: number) => PAD.left + (xMax === xMin ? 0.5 : (x - xMin) / (xMax - xMin)) * plotW
  const sy = (y: number) => PAD.top + (1 - (y - yMin) / (yMax - yMin)) * plotH

  // Tapping picks the point closest to the tap, horizontally.
  function pick(event: MouseEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0) return
    const x = ((event.clientX - rect.left) / rect.width) * W
    let best: ChartPoint | null = null
    for (const point of all) {
      if (!best || Math.abs(sx(point.x) - x) < Math.abs(sx(best.x) - x)) best = point
    }
    setSelected(best)
  }

  return (
    <div className="flex flex-col gap-1">
      <p aria-live="polite" className="min-h-5 text-sm font-semibold">
        {selected ? selected.label : <span className="font-normal text-secondary">{t('chart.tapHint')}</span>}
      </p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={ariaLabel}
        onClick={pick}
        className="chart-in w-full cursor-pointer select-none"
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={W - PAD.right} y1={sy(tick)} y2={sy(tick)} stroke="var(--border)" />
            <text x={PAD.left - 6} y={sy(tick) + 4} textAnchor="end" fontSize="11" fill="var(--secondary)">
              {formatTick(tick)}
            </text>
          </g>
        ))}
        <text x={PAD.left} y={H - 6} fontSize="11" fill="var(--secondary)">
          {xLabels[0]}
        </text>
        <text x={W - PAD.right} y={H - 6} textAnchor="end" fontSize="11" fill="var(--secondary)">
          {xLabels[1]}
        </text>

        {series.map((s) =>
          s.kind === 'dots' ? (
            <g key={s.id}>
              {s.points.map((p, i) => (
                <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r="2.5" fill="var(--muted)" />
              ))}
            </g>
          ) : s.points.length === 1 ? (
            <circle key={s.id} cx={sx(s.points[0]!.x)} cy={sy(s.points[0]!.y)} r="3.5" fill="var(--accent-ink)" />
          ) : (
            <path
              key={s.id}
              d={s.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ')}
              fill="none"
              stroke="var(--accent-ink)"
              strokeWidth="2.5"
              pathLength="1"
              className="chart-line"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ),
        )}

        {selected && (
          // Moved with transforms, so the marker glides to the next tapped point.
          <g className="chart-marker" style={{ transform: `translateX(${sx(selected.x)}px)` }}>
            <line
              x1="0"
              x2="0"
              y1={PAD.top}
              y2={H - PAD.bottom}
              stroke="var(--secondary)"
              strokeDasharray="3 3"
            />
            <circle
              r="5"
              fill="var(--accent)"
              stroke="var(--fg)"
              strokeWidth="1.5"
              className="chart-marker"
              style={{ transform: `translateY(${sy(selected.y)}px)` }}
            />
          </g>
        )}
      </svg>
    </div>
  )
}

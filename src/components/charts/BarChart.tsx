import { useState } from 'react'
import type { MouseEvent } from 'react'
import { niceTicks } from '../../domain/chart.ts'
import { t } from '../../i18n/index.ts'

// Hand-built SVG bar chart (docs/phase-4-plan.md, Q1 and decision K), the companion of
// LineChart. Bars start at 0. A bar may carry a target, drawn as a short line across it.

export type ChartBar = {
  key: string
  /** null: no data (drawn empty), which is different from 0. */
  value: number | null
  target?: number | null
  /** Shown above the chart when the bar is tapped. */
  label: string
}

const W = 320
const H = 176
const PAD = { left: 44, right: 8, top: 10, bottom: 24 }

export function BarChart({
  bars,
  xLabels,
  formatTick,
  ariaLabel,
}: {
  bars: ChartBar[]
  xLabels: [string, string]
  formatTick: (value: number) => string
  ariaLabel: string
}) {
  const [selected, setSelected] = useState<number | null>(null)

  const values = bars.flatMap((b) => [b.value ?? 0, b.target ?? 0])
  const ticks = niceTicks(0, Math.max(...values, 0))
  if (bars.length === 0 || ticks.length < 2) return null
  const yMax = ticks.at(-1)!
  const yMin = Math.min(0, ticks[0]!)

  const plotW = W - PAD.left - PAD.right
  const plotH = H - PAD.top - PAD.bottom
  const slot = plotW / bars.length
  const barW = Math.max(2, slot * 0.64)
  const sy = (y: number) => PAD.top + (1 - (y - yMin) / (yMax - yMin)) * plotH
  const barX = (i: number) => PAD.left + i * slot + (slot - barW) / 2

  function pick(event: MouseEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0) return
    const x = ((event.clientX - rect.left) / rect.width) * W
    const index = Math.floor((x - PAD.left) / slot)
    setSelected(Math.min(bars.length - 1, Math.max(0, index)))
  }

  const picked = selected === null ? null : bars[selected]

  return (
    <div className="flex flex-col gap-1">
      <p aria-live="polite" className="min-h-5 text-sm font-semibold">
        {picked ? picked.label : <span className="font-normal text-secondary">{t('chart.tapHint')}</span>}
      </p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={ariaLabel}
        onClick={pick}
        className="chart-in w-full cursor-pointer select-none"
      >
        {ticks
          .filter((tick) => tick >= 0)
          .map((tick) => (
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

        {bars.map((bar, i) => {
          const isSelected = i === selected
          const top = sy(Math.max(0, bar.value ?? 0))
          return (
            <g key={bar.key}>
              {bar.value !== null && bar.value > 0 && (
                <rect
                  x={barX(i)}
                  y={top}
                  width={barW}
                  height={Math.max(0, sy(0) - top)}
                  rx="3"
                  className="chart-bar"
                  style={{ animationDelay: `${Math.round((i / bars.length) * 250)}ms` }}
                  fill={isSelected ? 'var(--accent)' : 'var(--accent-ink)'}
                  stroke={isSelected ? 'var(--fg)' : 'none'}
                  strokeWidth="1.5"
                />
              )}
              {bar.target != null && bar.target > 0 && (
                <line
                  x1={barX(i) - 1}
                  x2={barX(i) + barW + 1}
                  y1={sy(bar.target)}
                  y2={sy(bar.target)}
                  stroke="var(--fg)"
                  strokeWidth="1.5"
                  strokeDasharray="3 2"
                />
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

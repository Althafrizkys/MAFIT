import { useLayoutEffect, useRef } from 'react'
import { MOTION_EASE, motionAllowed } from '../../lib/motion.ts'

type Option<T extends string> = { value: T; label: string }

type SegmentedProps<T extends string> = {
  label: string
  options: Option<T>[]
  value: T | ''
  onChange: (value: T) => void
  /** 2 = two options per row, for labels too long to fit four in one row with the "✓". */
  columns?: 2
}

/**
 * A row of mutually exclusive choices (radio group). Each option is at least 44px tall.
 * The lime highlight slides from the previous choice to the new one (PRD 13.27).
 */
export function Segmented<T extends string>({ label, options, value, onChange, columns }: SegmentedProps<T>) {
  const boxRef = useRef<HTMLDivElement>(null)
  const highlightRef = useRef<HTMLSpanElement>(null)
  const index = options.findIndex((option) => option.value === value)
  const previousIndex = useRef(index)

  useLayoutEffect(() => {
    const from = boxRef.current?.children[previousIndex.current]?.getBoundingClientRect()
    const to = boxRef.current?.children[index]?.getBoundingClientRect()
    const moved = previousIndex.current !== index
    previousIndex.current = index
    if (!moved || !from || !to || !motionAllowed()) return
    highlightRef.current?.animate(
      [
        {
          transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`,
          width: `${from.width}px`,
          height: `${from.height}px`,
        },
        { transform: 'none', width: `${to.width}px`, height: `${to.height}px` },
      ],
      { duration: 280, easing: MOTION_EASE },
    )
  }, [index])

  return (
    <div
      ref={boxRef}
      role="radiogroup"
      aria-label={label}
      className={`${columns === 2 ? 'grid grid-cols-2' : 'flex flex-wrap'} isolate gap-1 glass rounded-control p-1`}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={`relative min-h-11 flex-1 rounded-[0.75rem] px-3 text-sm font-semibold transition-colors duration-200 ${
              selected ? 'text-accent-fg' : 'text-secondary'
            }`}
          >
            {/* Behind every label of the group, so it never covers one while it slides. */}
            {selected && (
              <span ref={highlightRef} aria-hidden="true" className="absolute inset-0 -z-10 rounded-[0.75rem] bg-accent" />
            )}
            {selected ? '✓ ' : ''}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

type Option<T extends string> = { value: T; label: string }

type SegmentedProps<T extends string> = {
  label: string
  options: Option<T>[]
  value: T | ''
  onChange: (value: T) => void
  /** 2 = two options per row, for labels too long to fit four in one row with the "✓". */
  columns?: 2
}

/** A row of mutually exclusive choices (radio group). Each option is at least 44px tall. */
export function Segmented<T extends string>({ label, options, value, onChange, columns }: SegmentedProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`${columns === 2 ? 'grid grid-cols-2' : 'flex flex-wrap'} gap-1 rounded-control border border-border bg-surface p-1`}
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
            className={`min-h-11 flex-1 rounded-[0.625rem] px-3 text-sm font-semibold ${
              selected ? 'bg-accent text-accent-fg' : 'text-secondary'
            }`}
          >
            {selected ? '✓ ' : ''}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

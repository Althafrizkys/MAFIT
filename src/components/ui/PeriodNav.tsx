type Step = { label: string; onClick: () => void; disabled: boolean }

/** "‹ 14–20 Dec ›": one step back or forward through weeks or months. */
export function PeriodNav({ label, previous, next }: { label: string; previous: Step; next: Step }) {
  const button = (step: Step, symbol: string) => (
    <button
      type="button"
      aria-label={step.label}
      disabled={step.disabled}
      onClick={step.onClick}
      className="flex size-11 items-center justify-center text-xl disabled:opacity-30"
    >
      {symbol}
    </button>
  )
  return (
    <div className="flex items-center justify-between">
      {button(previous, '‹')}
      <span aria-live="polite" className="font-semibold first-letter:uppercase">
        {label}
      </span>
      {button(next, '›')}
    </div>
  )
}

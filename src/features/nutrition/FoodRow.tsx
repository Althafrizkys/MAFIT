import { t } from '../../i18n/index.ts'

/** One food (or template) to tap, with its amount and calories. */
export function FoodRow({
  name,
  detail,
  calories,
  builtIn = false,
  onClick,
}: {
  name: string
  detail: string
  calories: string
  builtIn?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2 text-left"
    >
      <span className="min-w-0">
        <span className="block truncate font-semibold">{name}</span>
        <span className="block text-sm text-secondary">
          {detail}
          {builtIn && (
            <span className="ml-2 rounded-full border border-border px-1.5 py-0.5 text-xs">{t('foods.builtIn')}</span>
          )}
        </span>
      </span>
      <span className="shrink-0 font-semibold">{calories}</span>
    </button>
  )
}

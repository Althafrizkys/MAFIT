import { useState } from 'react'
import { Card } from '../../components/ui/Card.tsx'
import { inputClass } from '../../components/ui/Field.tsx'
import { PickerDialog } from '../../components/ui/PickerDialog.tsx'
import { matchesFood } from '../../data/foodCatalog.ts'
import type { CatalogFood } from '../../data/foodCatalog.ts'
import { t } from '../../i18n/index.ts'
import { formatAmount } from '../../lib/number.ts'
import { FoodRow } from './FoodRow.tsx'

/** Full-screen food chooser, for adding a food to a template. */
export function FoodPicker({
  foods,
  onPick,
  onClose,
}: {
  foods: CatalogFood[]
  onPick: (food: CatalogFood) => void
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const visible = foods.filter((food) => matchesFood(food, query))
  return (
    <PickerDialog title={t('templates.addFood')} onClose={onClose}>
      <input
        type="search"
        aria-label={t('foods.search')}
        placeholder={t('foods.search')}
        className={inputClass}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {visible.length === 0 ? (
        <p className="text-center text-secondary">{t('foods.noMatch')}</p>
      ) : (
        <Card className="p-0!">
          <ul className="divide-y divide-border">
            {visible.map((food) => (
              <li key={food.id}>
                <FoodRow
                  name={food.name}
                  detail={`${formatAmount(food.servingSize)} ${food.servingUnit}`}
                  builtIn={food.builtIn}
                  calories={`${formatAmount(food.calories)} kcal`}
                  onClick={() => onPick(food)}
                />
              </li>
            ))}
          </ul>
        </Card>
      )}
    </PickerDialog>
  )
}

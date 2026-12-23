import { useId, useState } from 'react'
import { Field, inputClass } from '../../components/ui/Field.tsx'
import { t } from '../../i18n/index.ts'

/** A password with a Show/Hide button. `isNew` asks the password manager to save it. */
export function PasswordField({
  label,
  value,
  onChange,
  isNew,
  invalid,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  isNew: boolean
  invalid: boolean
}) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  return (
    <Field label={label} htmlFor={id} error={invalid ? 'account.error.password' : undefined}>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          name="password"
          autoComplete={isNew ? 'new-password' : 'current-password'}
          autoCapitalize="none"
          spellCheck={false}
          className={`${inputClass} pr-28`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-0 px-4 text-sm font-semibold text-accent-ink"
        >
          {visible ? t('account.hide') : t('account.show')}
        </button>
      </div>
      {isNew && <p className="text-sm text-secondary">{t('account.passwordNote')}</p>}
    </Field>
  )
}

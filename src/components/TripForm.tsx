import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import type { TripInput } from '../types'
import { tripSchema, type TripFormValues } from '../utils/validation'
import { isValidISODate, tripLength } from '../utils/dates'
import { CURRENCIES } from '../utils/money'
import { FormField } from './FormField'
import { describedBy } from '../utils/a11y'

interface TripFormProps {
  initialValues?: TripInput
  submitLabel: string
  onSubmit: (values: TripInput) => void
  onCancel?: () => void
}

const EMPTY: TripFormValues = {
  name: '',
  destination: '',
  startDate: '',
  endDate: '',
  budget: Number.NaN,
  currency: 'BRL',
  notes: '',
}

export function TripForm({ initialValues, submitLabel, onSubmit, onCancel }: TripFormProps) {
  const { t } = useTranslation()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitted, isValid },
  } = useForm<TripFormValues>({
    resolver: zodResolver(tripSchema),
    defaultValues: initialValues ? { ...EMPTY, ...initialValues } : EMPTY,
    mode: 'onTouched',
  })

  const [startDate, endDate] = useWatch({ control, name: ['startDate', 'endDate'] })
  const duration =
    isValidISODate(startDate) && isValidISODate(endDate) ? tripLength(startDate, endDate) : 0

  const err = (key: keyof TripFormValues) => {
    const message = errors[key]?.message
    return message ? t(message) : undefined
  }

  const submit = handleSubmit((values) => {
    onSubmit({
      ...values,
      name: values.name.trim(),
      destination: values.destination.trim(),
      notes: values.notes?.trim() || undefined,
    })
  })

  return (
    <form className="card form" onSubmit={submit} noValidate>
      {isSubmitted && !isValid && (
        <p id="trip-form-summary" className="form__summary" role="alert">
          {t('form.errorsSummary')}
        </p>
      )}
      <div className="form__grid">
        <FormField id="name" label={t('form.name')} error={err('name')} className="span-2">
          <input
            id="name"
            type="text"
            placeholder={t('form.namePlaceholder')}
            aria-invalid={!!errors.name}
            aria-describedby={describedBy('name', err('name'))}
            {...register('name')}
          />
        </FormField>
        <FormField id="destination" label={t('form.destination')} error={err('destination')} className="span-2">
          <input
            id="destination"
            type="text"
            placeholder={t('form.destinationPlaceholder')}
            aria-invalid={!!errors.destination}
            aria-describedby={describedBy('destination', err('destination'))}
            {...register('destination')}
          />
        </FormField>
        <FormField id="startDate" label={t('form.startDate')} error={err('startDate')}>
          <input
            id="startDate"
            type="date"
            aria-invalid={!!errors.startDate}
            aria-describedby={describedBy('startDate', err('startDate'))}
            {...register('startDate')}
          />
        </FormField>
        <FormField
          id="endDate"
          label={t('form.endDate')}
          error={err('endDate')}
          hint={duration > 0 ? t('form.duration', { count: duration }) : undefined}
        >
          <input
            id="endDate"
            type="date"
            min={startDate || undefined}
            aria-invalid={!!errors.endDate}
            aria-describedby={describedBy(
              'endDate',
              err('endDate'),
              duration > 0 ? 'hint' : undefined,
            )}
            {...register('endDate')}
          />
        </FormField>
        <FormField id="budget" label={t('form.budget')} error={err('budget')}>
          <input
            id="budget"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            aria-invalid={!!errors.budget}
            aria-describedby={describedBy('budget', err('budget'))}
            {...register('budget', { valueAsNumber: true })}
          />
        </FormField>
        <FormField id="currency" label={t('form.currency')}>
          <select id="currency" {...register('currency')}>
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="notes" label={t('form.notes')} error={err('notes')} className="span-2">
          <textarea id="notes" rows={3} aria-invalid={!!errors.notes} {...register('notes')} />
        </FormField>
      </div>
      <div className="form__actions">
        {onCancel && (
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            {t('form.cancel')}
          </button>
        )}
        <button type="submit" className="btn btn--primary">
          {submitLabel}
        </button>
      </div>
    </form>
  )
}

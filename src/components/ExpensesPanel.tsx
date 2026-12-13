import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { ExpenseCategory, Trip } from '../types'
import { useTripStore } from '../store/useTripStore'
import { budgetStatus, CATEGORY_COLORS, EXPENSE_CATEGORIES, totalsByCategory } from '../utils/expenses'
import { formatCurrency, formatPercent } from '../utils/money'
import { formatDate } from '../utils/dates'
import { useLocale } from '../hooks/useLocale'
import { ProgressBar } from './ProgressBar'
import { CategoryChart } from './CategoryChart'

export function ExpensesPanel({ trip }: { trip: Trip }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const addExpense = useTripStore((s) => s.addExpense)
  const removeExpense = useTripStore((s) => s.removeExpense)

  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<ExpenseCategory>('alimentacao')
  const [date, setDate] = useState(trip.startDate)
  const [errors, setErrors] = useState<{ description?: string; amount?: string }>({})

  const status = budgetStatus(trip.budget, trip.expenses)
  const totals = totalsByCategory(trip.expenses)
  const money = (v: number) => formatCurrency(v, trip.currency, locale)
  const sorted = [...trip.expenses].sort((a, b) => b.date.localeCompare(a.date))

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const value = Number(amount.replace(',', '.'))
    const next: typeof errors = {}
    if (!description.trim()) next.description = t('expenses.descriptionRequired')
    if (!Number.isFinite(value) || value <= 0) next.amount = t('expenses.amountInvalid')
    setErrors(next)
    if (Object.keys(next).length > 0) return
    addExpense(trip.id, { description: description.trim(), amount: value, category, date })
    setDescription('')
    setAmount('')
  }

  return (
    <section aria-labelledby="expenses-title" className="expenses">
      <h2 id="expenses-title" className="sr-only">
        {t('expenses.title')}
      </h2>
      <div className="stats">
        <div className="stat">
          <span className="stat__label">{t('expenses.budget')}</span>
          <strong className="stat__value">{money(trip.budget)}</strong>
        </div>
        <div className="stat">
          <span className="stat__label">{t('expenses.spent')}</span>
          <strong className="stat__value" data-testid="spent">{money(status.spent)}</strong>
        </div>
        <div className={`stat stat--${status.level}`}>
          <span className="stat__label">{status.remaining < 0 ? t('expenses.over') : t('expenses.remaining')}</span>
          <strong className="stat__value" data-testid="remaining">{money(Math.abs(status.remaining))}</strong>
        </div>
      </div>
      <div className="card budget-card">
        <div className="budget-card__head">
          <span className={`badge badge--${status.level}`} role="status">
            {t(`expenses.levels.${status.level}`)}
          </span>
          <span className="muted">{t('expenses.usage', { percent: formatPercent(status.percent, locale) })}</span>
        </div>
        <ProgressBar value={status.percent} tone={status.level} label={t('expenses.usage', { percent: formatPercent(status.percent, locale) })} />
      </div>

      <div className="expenses__grid">
        <div className="card">
          <CategoryChart totals={totals} budget={trip.budget} currency={trip.currency} />
        </div>

        <form className="card form" onSubmit={handleSubmit} noValidate>
          <h3 className="card__title">{t('expenses.add')}</h3>
          <div className={`field ${errors.description ? 'field--error' : ''}`}>
            <label htmlFor="exp-description">{t('expenses.description')}</label>
            <input
              id="exp-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('expenses.descriptionPlaceholder')}
              aria-invalid={!!errors.description}
              aria-describedby={errors.description ? 'exp-description-error' : undefined}
            />
            {errors.description && (
              <small id="exp-description-error" className="field__error" role="alert">
                {errors.description}
              </small>
            )}
          </div>
          <div className="form__row">
            <div className={`field ${errors.amount ? 'field--error' : ''}`}>
              <label htmlFor="exp-amount">
                {t('expenses.amount')} ({trip.currency})
              </label>
              <input
                id="exp-amount"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
                aria-invalid={!!errors.amount}
                aria-describedby={errors.amount ? 'exp-amount-error' : undefined}
              />
              {errors.amount && (
                <small id="exp-amount-error" className="field__error" role="alert">
                  {errors.amount}
                </small>
              )}
            </div>
            <div className="field">
              <label htmlFor="exp-category">{t('expenses.category')}</label>
              <select
                id="exp-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t(`expenses.categories.${c}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="exp-date">{t('expenses.date')}</label>
            <input id="exp-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <button type="submit" className="btn btn--primary">
            {t('expenses.add')}
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="card__title">{t('expenses.list')}</h3>
        {sorted.length === 0 ? (
          <p className="empty">{t('expenses.empty')}</p>
        ) : (
          <ul className="expense-list">
            {sorted.map((e) => (
              <li key={e.id} className="expense">
                <span className="dot" style={{ background: CATEGORY_COLORS[e.category] }} aria-hidden="true" />
                <div className="expense__body">
                  <strong>{e.description}</strong>
                  <span className="muted small">
                    {t(`expenses.categories.${e.category}`)} · {formatDate(e.date, locale)}
                  </span>
                </div>
                <span className="expense__amount">{money(e.amount)}</span>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  onClick={() => removeExpense(trip.id, e.id)}
                  aria-label={t('expenses.remove', { description: e.description })}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Trip } from '../types'
import { daysUntil, formatDate, tripLength, tripStatus } from '../utils/dates'
import { budgetStatus } from '../utils/expenses'
import { formatCurrency, formatPercent } from '../utils/money'
import { useLocale } from '../hooks/useLocale'
import { ProgressBar } from './ProgressBar'

export function TripCard({ trip, today }: { trip: Trip; today?: Date }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const status = tripStatus(trip.startDate, trip.endDate, today)
  const budget = budgetStatus(trip.budget, trip.expenses)
  const statusText =
    status === 'upcoming'
      ? t('trips.status.upcoming', { count: daysUntil(trip.startDate, today) })
      : t(`trips.status.${status}`)

  return (
    <article className="card trip-card">
      <div className="trip-card__header">
        <span className={`badge badge--${status}`}>{statusText}</span>
        <span className="muted">{t('trips.days', { count: tripLength(trip.startDate, trip.endDate) })}</span>
      </div>
      <h2 className="trip-card__title">
        <Link to={`/viagens/${trip.id}`} className="stretched-link">
          {trip.name}
        </Link>
      </h2>
      <p className="trip-card__destination">
        <span aria-hidden="true">📍</span> {trip.destination}
      </p>
      <p className="muted">
        {formatDate(trip.startDate, locale)} – {formatDate(trip.endDate, locale)}
      </p>
      <ProgressBar value={budget.percent} tone={budget.level} label={t('expenses.usage', { percent: formatPercent(budget.percent, locale) })} />
      <p className="trip-card__budget">
        {t('trips.spentOf', {
          spent: formatCurrency(budget.spent, trip.currency, locale),
          budget: formatCurrency(trip.budget, trip.currency, locale),
        })}
      </p>
    </article>
  )
}

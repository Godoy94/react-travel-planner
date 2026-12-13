import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useTripStore } from '../store/useTripStore'
import { TripCard } from '../components/TripCard'
import { tripStatus } from '../utils/dates'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function TripsPage() {
  const { t } = useTranslation()
  const trips = useTripStore((s) => s.trips)
  const [query, setQuery] = useState('')
  useDocumentTitle(t('trips.title'))

  const normalized = query.trim().toLowerCase()
  const filtered = [...trips]
    .filter(
      (trip) =>
        !normalized ||
        trip.name.toLowerCase().includes(normalized) ||
        trip.destination.toLowerCase().includes(normalized),
    )
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
  const upcoming = trips.filter((trip) => tripStatus(trip.startDate, trip.endDate) !== 'finished').length

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t('trips.title')}</h1>
          <p className="muted">{t('trips.subtitle')}</p>
        </div>
        <Link to="/viagens/nova" className="btn btn--primary">
          + {t('nav.newTrip')}
        </Link>
      </div>

      {trips.length === 0 ? (
        <div className="card empty-state">
          <p>{t('trips.empty')}</p>
          <Link to="/viagens/nova" className="btn btn--primary">
            {t('trips.emptyCta')}
          </Link>
        </div>
      ) : (
        <>
          <div className="stats">
            <div className="stat">
              <span className="stat__label">{t('trips.stats.trips')}</span>
              <strong className="stat__value">{trips.length}</strong>
            </div>
            <div className="stat">
              <span className="stat__label">{t('trips.stats.upcoming')}</span>
              <strong className="stat__value">{upcoming}</strong>
            </div>
          </div>
          <div className="search">
            <label htmlFor="trip-search" className="sr-only">
              {t('trips.search')}
            </label>
            <input
              id="trip-search"
              type="search"
              placeholder={t('trips.search')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {filtered.length === 0 ? (
            <p className="empty" role="status">
              {t('trips.noResults', { query })}
            </p>
          ) : (
            <div className="trip-grid">
              {filtered.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          )}
        </>
      )}
    </>
  )
}

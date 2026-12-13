import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useTrip, useTripStore } from '../store/useTripStore'
import { Tabs } from '../components/Tabs'
import { ItineraryBoard } from '../components/ItineraryBoard'
import { ExpensesPanel } from '../components/ExpensesPanel'
import { PackingChecklist } from '../components/PackingChecklist'
import { CurrencyConverter } from '../components/CurrencyConverter'
import { formatDate, tripLength } from '../utils/dates'
import { formatCurrency } from '../utils/money'
import { useLocale } from '../hooks/useLocale'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { NotFoundPage } from './NotFoundPage'

const TABS = ['roteiro', 'gastos', 'bagagem', 'cambio'] as const

export function TripDetailPage() {
  const { t } = useTranslation()
  const locale = useLocale()
  const { id } = useParams()
  const navigate = useNavigate()
  const trip = useTrip(id)
  const removeTrip = useTripStore((s) => s.removeTrip)
  const [params, setParams] = useSearchParams()
  useDocumentTitle(trip?.name ?? t('detail.notFound'))

  if (!trip) return <NotFoundPage message={t('detail.notFound')} />

  const tab = TABS.find((x) => x === params.get('aba')) ?? 'roteiro'

  const handleRemove = () => {
    if (window.confirm(t('detail.confirmRemove', { name: trip.name }))) {
      removeTrip(trip.id)
      navigate('/')
    }
  }

  return (
    <>
      <Link to="/" className="back-link">
        ← {t('detail.back')}
      </Link>
      <header className="trip-hero">
        <div>
          <h1>{trip.name}</h1>
          <p className="trip-hero__meta">
            <span>📍 {trip.destination}</span>
            <span>
              🗓️ {formatDate(trip.startDate, locale)} – {formatDate(trip.endDate, locale)} ·{' '}
              {t('trips.days', { count: tripLength(trip.startDate, trip.endDate) })}
            </span>
            <span>
              💰 {t('expenses.budget')}: {formatCurrency(trip.budget, trip.currency, locale)}
            </span>
          </p>
          {trip.notes && <p className="muted">{trip.notes}</p>}
        </div>
        <div className="trip-hero__actions">
          <Link to={`/viagens/${trip.id}/editar`} className="btn btn--ghost">
            {t('detail.edit')}
          </Link>
          <button type="button" className="btn btn--danger" onClick={handleRemove}>
            {t('detail.remove')}
          </button>
        </div>
      </header>
      <Tabs
        label={t('detail.tabsLabel')}
        active={tab}
        onChange={(next) => setParams(next === 'roteiro' ? {} : { aba: next }, { replace: true })}
        items={[
          { id: 'roteiro', label: `🗺️ ${t('detail.tabs.itinerary')}`, content: <ItineraryBoard trip={trip} /> },
          { id: 'gastos', label: `💳 ${t('detail.tabs.expenses')}`, content: <ExpensesPanel trip={trip} /> },
          { id: 'bagagem', label: `🧳 ${t('detail.tabs.packing')}`, content: <PackingChecklist trip={trip} /> },
          {
            id: 'cambio',
            label: `💱 ${t('detail.tabs.currency')}`,
            content: (
              <CurrencyConverter
                defaultFrom={trip.currency}
                defaultTo={trip.currency === 'BRL' ? 'EUR' : 'BRL'}
                defaultAmount={trip.budget}
              />
            ),
          },
        ]}
      />
    </>
  )
}

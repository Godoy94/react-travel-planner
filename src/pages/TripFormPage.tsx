import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { TripForm } from '../components/TripForm'
import { useTrip, useTripStore } from '../store/useTripStore'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { NotFoundPage } from './NotFoundPage'

export function NewTripPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const addTrip = useTripStore((s) => s.addTrip)
  useDocumentTitle(t('form.createTitle'))

  return (
    <div className="narrow">
      <h1>{t('form.createTitle')}</h1>
      <TripForm
        submitLabel={t('form.create')}
        onSubmit={(values) => navigate(`/viagens/${addTrip(values)}`)}
        onCancel={() => navigate('/')}
      />
    </div>
  )
}

export function EditTripPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const navigate = useNavigate()
  const trip = useTrip(id)
  const updateTrip = useTripStore((s) => s.updateTrip)
  useDocumentTitle(t('form.editTitle'))

  if (!trip) return <NotFoundPage message={t('detail.notFound')} />

  return (
    <div className="narrow">
      <h1>{t('form.editTitle')}</h1>
      <TripForm
        initialValues={{
          name: trip.name,
          destination: trip.destination,
          startDate: trip.startDate,
          endDate: trip.endDate,
          budget: trip.budget,
          currency: trip.currency,
          notes: trip.notes ?? '',
        }}
        submitLabel={t('form.save')}
        onSubmit={(values) => {
          updateTrip(trip.id, values)
          navigate(`/viagens/${trip.id}`)
        }}
        onCancel={() => navigate(`/viagens/${trip.id}`)}
      />
    </div>
  )
}

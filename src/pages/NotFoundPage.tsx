import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export function NotFoundPage({ message }: { message?: string }) {
  const { t } = useTranslation()
  return (
    <div className="card empty-state">
      <h1>{message ?? t('notFound.title')}</h1>
      <Link to="/" className="btn btn--primary">
        {t('notFound.back')}
      </Link>
    </div>
  )
}

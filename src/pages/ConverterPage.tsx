import { useTranslation } from 'react-i18next'
import { CurrencyConverter } from '../components/CurrencyConverter'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function ConverterPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('currency.title'))
  return (
    <div className="narrow">
      <h1>{t('nav.converter')}</h1>
      <CurrencyConverter />
    </div>
  )
}

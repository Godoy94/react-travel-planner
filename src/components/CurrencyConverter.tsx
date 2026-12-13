import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { CurrencyCode } from '../types'
import { useRates } from '../hooks/useRates'
import { convert } from '../services/currency'
import { CURRENCIES, formatCurrency } from '../utils/money'
import { useLocale } from '../hooks/useLocale'

interface CurrencyConverterProps {
  defaultFrom?: CurrencyCode
  defaultTo?: CurrencyCode
  defaultAmount?: number
}

export function CurrencyConverter({ defaultFrom = 'BRL', defaultTo = 'EUR', defaultAmount = 100 }: CurrencyConverterProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const uid = useId()
  const [amount, setAmount] = useState(String(defaultAmount))
  const [from, setFrom] = useState<CurrencyCode>(defaultFrom)
  const [to, setTo] = useState<CurrencyCode>(defaultTo)
  const { data, loading, refresh } = useRates(from)

  const value = Number(amount.replace(',', '.'))
  const result = data && Number.isFinite(value) ? convert(value, from, to, data) : null
  const rate = data ? convert(1, from, to, data) : null

  const swap = () => {
    setFrom(to)
    setTo(from)
  }

  return (
    <section className="card converter" aria-labelledby={`${uid}-title`}>
      <h2 id={`${uid}-title`} className="card__title">
        {t('currency.title')}
      </h2>
      <p className="muted small">{t('currency.subtitle')}</p>
      <div className="converter__row">
        <div className="field">
          <label htmlFor={`${uid}-amount`}>{t('currency.amount')}</label>
          <input
            id={`${uid}-amount`}
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-from`}>{t('currency.from')}</label>
          <select id={`${uid}-from`} value={from} onChange={(e) => setFrom(e.target.value as CurrencyCode)}>
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <button type="button" className="icon-btn converter__swap" onClick={swap} aria-label={t('currency.swap')}>
          ⇄
        </button>
        <div className="field">
          <label htmlFor={`${uid}-to`}>{t('currency.to')}</label>
          <select id={`${uid}-to`} value={to} onChange={(e) => setTo(e.target.value as CurrencyCode)}>
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="converter__result" aria-live="polite" aria-busy={loading}>
        {loading && !data ? (
          <p className="muted">{t('currency.loading')}</p>
        ) : result === null ? (
          <p className="muted">{t('currency.unavailable')}</p>
        ) : (
          <>
            <span className="muted small">{t('currency.result')}</span>
            <strong className="converter__value" data-testid="conversion-result">
              {formatCurrency(result, to, locale)}
            </strong>
            {rate !== null && (
              <span className="muted small">
                {t('currency.rateLine', {
                  from,
                  to,
                  rate: rate.toLocaleString(locale, { maximumFractionDigits: 4 }),
                })}
              </span>
            )}
          </>
        )}
      </div>

      {data && (
        <p className={`small ${data.source === 'mock' ? 'warning-text' : 'muted'}`}>
          {data.source === 'api'
            ? t('currency.sourceApi', {
                date: new Date(data.updatedAt).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' }),
              })
            : t('currency.sourceMock')}{' '}
          <button type="button" className="link-btn" onClick={refresh}>
            {t('currency.refresh')}
          </button>
        </p>
      )}
    </section>
  )
}

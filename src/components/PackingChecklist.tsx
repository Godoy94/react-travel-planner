import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Trip } from '../types'
import { useTripStore } from '../store/useTripStore'
import { progress } from '../utils/list'
import { ProgressBar } from './ProgressBar'

export function PackingChecklist({ trip }: { trip: Trip }) {
  const { t } = useTranslation()
  const addItem = useTripStore((s) => s.addPackingItem)
  const addItems = useTripStore((s) => s.addPackingItems)
  const toggle = useTripStore((s) => s.togglePackingItem)
  const remove = useTripStore((s) => s.removePackingItem)
  const [label, setLabel] = useState('')

  const packed = trip.packing.filter((p) => p.packed).length
  const total = trip.packing.length
  const percent = progress(packed, total)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!label.trim()) return
    addItem(trip.id, label)
    setLabel('')
  }

  return (
    <section className="card packing" aria-labelledby="packing-title">
      <div className="packing__head">
        <h2 id="packing-title" className="card__title">
          {t('packing.title')}
        </h2>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => addItems(trip.id, t('packing.suggestions', { returnObjects: true }) as string[])}
        >
          ✨ {t('packing.essentials')}
        </button>
      </div>
      <p className="muted" aria-live="polite">
        {t('packing.progress', { packed, total })}
      </p>
      <ProgressBar value={percent} tone={percent === 100 ? 'ok' : 'brand'} label={t('packing.progress', { packed, total })} />
      {total > 0 && packed === total && <p className="success">{t('packing.allPacked')}</p>}

      <form className="inline-form" onSubmit={handleSubmit}>
        <label htmlFor="packing-new" className="sr-only">
          {t('packing.newItem')}
        </label>
        <input
          id="packing-new"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={t('packing.newItemPlaceholder')}
        />
        <button type="submit" className="btn btn--primary" disabled={!label.trim()}>
          {t('packing.add')}
        </button>
      </form>

      {total === 0 ? (
        <p className="empty">{t('packing.empty')}</p>
      ) : (
        <ul className="packing-list">
          {trip.packing.map((item) => (
            <li key={item.id} className={`packing-item ${item.packed ? 'packing-item--done' : ''}`}>
              <label>
                <input type="checkbox" checked={item.packed} onChange={() => toggle(trip.id, item.id)} />
                <span>{item.label}</span>
              </label>
              <button
                type="button"
                className="icon-btn icon-btn--danger"
                onClick={() => remove(trip.id, item.id)}
                aria-label={t('packing.remove', { label: item.label })}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

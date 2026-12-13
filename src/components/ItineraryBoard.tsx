import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import type { Trip } from '../types'
import { useTripStore } from '../store/useTripStore'
import { formatDate, tripDays } from '../utils/dates'
import { useLocale } from '../hooks/useLocale'
import { ActivityItem } from './ActivityItem'

export function ItineraryBoard({ trip }: { trip: Trip }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const days = tripDays(trip.startDate, trip.endDate)
  const [selected, setSelected] = useState(days[0])
  const day = days.includes(selected) ? selected : days[0]
  const activities = trip.itinerary[day] ?? []
  const [liveMessage, setLiveMessage] = useState('')

  const addActivity = useTripStore((s) => s.addActivity)
  const moveActivity = useTripStore((s) => s.moveActivity)
  const updateActivity = useTripStore((s) => s.updateActivity)
  const removeActivity = useTripStore((s) => s.removeActivity)

  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')
  const [place, setPlace] = useState('')
  const [error, setError] = useState('')

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const titleOf = (id: string | number) => activities.find((a) => a.id === id)?.title ?? ''
  const positionOf = (id: string | number) => activities.findIndex((a) => a.id === id) + 1

  const announcements: Announcements = {
    onDragStart: ({ active }) => t('itinerary.announce.start', { title: titleOf(active.id) }),
    onDragOver: ({ active, over }) =>
      over ? t('itinerary.announce.over', { title: titleOf(active.id), position: positionOf(over.id) }) : undefined,
    onDragEnd: ({ active, over }) =>
      over ? t('itinerary.announce.end', { title: titleOf(active.id), position: positionOf(over.id) }) : undefined,
    onDragCancel: () => t('itinerary.announce.cancel'),
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = activities.findIndex((a) => a.id === active.id)
    const to = activities.findIndex((a) => a.id === over.id)
    moveActivity(trip.id, day, from, to)
  }

  const handleMove = (from: number, to: number) => {
    if (to < 0 || to >= activities.length) return
    moveActivity(trip.id, day, from, to)
    setLiveMessage(t('itinerary.announce.moved', { title: activities[from].title, position: to + 1 }))
  }

  const handleAdd = (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim()) {
      setError(t('itinerary.titleRequired'))
      return
    }
    addActivity(trip.id, day, {
      title: title.trim(),
      time: time || undefined,
      place: place.trim() || undefined,
    })
    setTitle('')
    setTime('')
    setPlace('')
    setError('')
  }

  return (
    <section className="itinerary" aria-labelledby="itinerary-title">
      <h2 id="itinerary-title" className="sr-only">
        {t('detail.tabs.itinerary')}
      </h2>
      <nav aria-label={t('itinerary.days')} className="days">
        <ul className="days__list">
          {days.map((d, i) => {
            const count = trip.itinerary[d]?.length ?? 0
            return (
              <li key={d}>
                <button
                  type="button"
                  className="day-chip"
                  aria-current={d === day ? 'date' : undefined}
                  onClick={() => setSelected(d)}
                >
                  <span className="day-chip__label">{t('itinerary.dayLabel', { n: i + 1 })}</span>
                  <span className="day-chip__date">
                    {formatDate(d, locale, { weekday: 'short', day: '2-digit', month: 'short' })}
                  </span>
                  <span className="day-chip__count">{t('itinerary.count', { count })}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="itinerary__grid">
        <div className="card">
          <h3 className="card__title">
            {t('itinerary.dayLabel', { n: days.indexOf(day) + 1 })} ·{' '}
            {formatDate(day, locale, { weekday: 'long', day: '2-digit', month: 'long' })}
          </h3>
          <p className="muted small" id="dnd-hint">
            {t('itinerary.hint')}
          </p>
          {activities.length === 0 ? (
            <p className="empty">{t('itinerary.empty')}</p>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
              accessibility={{
                announcements,
                screenReaderInstructions: { draggable: t('itinerary.hint') },
              }}
            >
              <SortableContext items={activities.map((a) => a.id)} strategy={verticalListSortingStrategy}>
                <ol className="activity-list" aria-describedby="dnd-hint">
                  {activities.map((activity, index) => (
                    <ActivityItem
                      key={activity.id}
                      activity={activity}
                      index={index}
                      total={activities.length}
                      onMove={handleMove}
                      onToggle={() => updateActivity(trip.id, day, activity.id, { done: !activity.done })}
                      onRemove={() => removeActivity(trip.id, day, activity.id)}
                    />
                  ))}
                </ol>
              </SortableContext>
            </DndContext>
          )}
          <p className="sr-only" role="status" aria-live="polite">
            {liveMessage}
          </p>
        </div>

        <form className="card form" onSubmit={handleAdd} noValidate>
          <h3 className="card__title">{t('itinerary.add')}</h3>
          <div className={`field ${error ? 'field--error' : ''}`}>
            <label htmlFor="activity-title">{t('itinerary.title')}</label>
            <input
              id="activity-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('itinerary.titlePlaceholder')}
              aria-invalid={!!error}
              aria-describedby={error ? 'activity-title-error' : undefined}
            />
            {error && (
              <small id="activity-title-error" className="field__error" role="alert">
                {error}
              </small>
            )}
          </div>
          <div className="form__row">
            <div className="field">
              <label htmlFor="activity-time">{t('itinerary.time')}</label>
              <input id="activity-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="activity-place">{t('itinerary.place')}</label>
              <input
                id="activity-place"
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                placeholder={t('itinerary.placePlaceholder')}
              />
            </div>
          </div>
          <button type="submit" className="btn btn--primary">
            {t('itinerary.add')}
          </button>
        </form>
      </div>
    </section>
  )
}

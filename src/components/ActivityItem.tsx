import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useTranslation } from 'react-i18next'
import type { Activity } from '../types'

interface ActivityItemProps {
  activity: Activity
  index: number
  total: number
  onMove: (from: number, to: number) => void
  onToggle: () => void
  onRemove: () => void
}

export function ActivityItem({ activity, index, total, onMove, onToggle, onRemove }: ActivityItemProps) {
  const { t } = useTranslation()
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: activity.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }
  const title = activity.title

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`activity ${isDragging ? 'activity--dragging' : ''} ${activity.done ? 'activity--done' : ''}`}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="icon-btn activity__handle"
        aria-label={t('itinerary.drag', { title })}
        {...attributes}
        {...listeners}
      >
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
          <circle cx="7" cy="5" r="1.6" />
          <circle cx="13" cy="5" r="1.6" />
          <circle cx="7" cy="10" r="1.6" />
          <circle cx="13" cy="10" r="1.6" />
          <circle cx="7" cy="15" r="1.6" />
          <circle cx="13" cy="15" r="1.6" />
        </svg>
      </button>
      <span className="activity__order" aria-hidden="true">
        {index + 1}
      </span>
      <input
        type="checkbox"
        className="activity__check"
        checked={activity.done}
        onChange={onToggle}
        aria-label={t('itinerary.done', { title })}
      />
      <div className="activity__body">
        <strong className="activity__title">{title}</strong>
        <span className="activity__meta">
          {activity.time && <span>🕒 {activity.time}</span>}
          {activity.place && <span>📍 {activity.place}</span>}
        </span>
      </div>
      <div className="activity__actions">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onMove(index, index - 1)}
          disabled={index === 0}
          aria-label={t('itinerary.moveUp', { title })}
        >
          ↑
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onMove(index, index + 1)}
          disabled={index === total - 1}
          aria-label={t('itinerary.moveDown', { title })}
        >
          ↓
        </button>
        <button
          type="button"
          className="icon-btn icon-btn--danger"
          onClick={onRemove}
          aria-label={t('itinerary.remove', { title })}
        >
          ✕
        </button>
      </div>
    </li>
  )
}

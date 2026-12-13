interface ProgressBarProps {
  value: number
  label: string
  tone?: 'ok' | 'warning' | 'over' | 'brand'
}

export function ProgressBar({ value, label, tone = 'brand' }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div
      className={`progress progress--${tone}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
    >
      <div className="progress__fill" style={{ width: `${clamped}%` }} />
    </div>
  )
}

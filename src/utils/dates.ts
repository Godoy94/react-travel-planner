const DAY_MS = 24 * 60 * 60 * 1000

/** Converte 'yyyy-mm-dd' em Date (UTC, meia-noite) sem surpresas de fuso. */
export function parseISODate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1))
}

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = parseISODate(value)
  return !Number.isNaN(date.getTime()) && toISODate(date) === value
}

/** Quantidade de dias da viagem, contando o dia de ida e o de volta. */
export function tripLength(start: string, end: string): number {
  const diff = parseISODate(end).getTime() - parseISODate(start).getTime()
  return Math.floor(diff / DAY_MS) + 1
}

/** Lista as datas ISO de cada dia da viagem. */
export function tripDays(start: string, end: string): string[] {
  const length = tripLength(start, end)
  if (length <= 0) return []
  const first = parseISODate(start).getTime()
  return Array.from({ length }, (_, i) => toISODate(new Date(first + i * DAY_MS)))
}

/** Dias que faltam até a data (negativo se já passou). */
export function daysUntil(date: string, today: Date = new Date()): number {
  const todayUTC = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((parseISODate(date).getTime() - todayUTC) / DAY_MS)
}

export type TripStatus = 'upcoming' | 'ongoing' | 'finished'

export function tripStatus(start: string, end: string, today: Date = new Date()): TripStatus {
  if (daysUntil(start, today) > 0) return 'upcoming'
  if (daysUntil(end, today) < 0) return 'finished'
  return 'ongoing'
}

export function formatDate(
  value: string,
  locale: string,
  options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' },
): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(parseISODate(value))
}

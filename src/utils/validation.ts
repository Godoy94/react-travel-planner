import { z } from 'zod'
import { isValidISODate, tripLength } from './dates'

export const MAX_TRIP_DAYS = 60

/**
 * As regras entre datas rodam mesmo se outros campos (nome, orçamento) estiverem
 * inválidos, para o usuário ver todos os erros de uma vez.
 */
function datesAreValid(payload: z.core.ParsePayload): boolean {
  const value = payload.value as { startDate?: unknown; endDate?: unknown }
  return (
    typeof value.startDate === 'string' &&
    typeof value.endDate === 'string' &&
    isValidISODate(value.startDate) &&
    isValidISODate(value.endDate)
  )
}

/** As mensagens são chaves de tradução (i18n), resolvidas no formulário. */
export const tripSchema = z
  .object({
    name: z.string().trim().min(3, 'validation.nameMin').max(60, 'validation.nameMax'),
    destination: z.string().trim().min(2, 'validation.destinationRequired'),
    startDate: z.string().refine(isValidISODate, 'validation.dateInvalid'),
    endDate: z.string().refine(isValidISODate, 'validation.dateInvalid'),
    budget: z
      .number({ error: 'validation.budgetNumber' })
      .positive('validation.budgetPositive')
      .max(10_000_000, 'validation.budgetMax'),
    currency: z.enum(['BRL', 'USD', 'EUR', 'GBP', 'ARS', 'CLP', 'JPY']),
    notes: z.string().max(300, 'validation.notesMax').optional(),
  })
  .refine((data) => tripLength(data.startDate, data.endDate) >= 1, {
    path: ['endDate'],
    message: 'validation.endBeforeStart',
    when: datesAreValid,
  })
  .refine((data) => tripLength(data.startDate, data.endDate) <= MAX_TRIP_DAYS, {
    path: ['endDate'],
    message: 'validation.tooLong',
    when: datesAreValid,
  })

export type TripFormValues = z.infer<typeof tripSchema>

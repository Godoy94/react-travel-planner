import { describe, expect, it } from 'vitest'
import { tripSchema } from './validation'

const valid = {
  name: 'Férias no Chile',
  destination: 'Santiago',
  startDate: '2027-07-01',
  endDate: '2027-07-08',
  budget: 8000,
  currency: 'BRL',
}

function errorsOf(data: unknown) {
  const result = tripSchema.safeParse(data)
  if (result.success) return {}
  return Object.fromEntries(result.error.issues.map((i) => [i.path.join('.'), i.message]))
}

describe('tripSchema', () => {
  it('aceita uma viagem válida', () => {
    expect(tripSchema.safeParse(valid).success).toBe(true)
  })

  it('exige nome, destino e orçamento positivo', () => {
    const errors = errorsOf({ ...valid, name: 'ab', destination: ' ', budget: 0 })
    expect(errors.name).toBe('validation.nameMin')
    expect(errors.destination).toBe('validation.destinationRequired')
    expect(errors.budget).toBe('validation.budgetPositive')
  })

  it('rejeita orçamento vazio (NaN)', () => {
    expect(errorsOf({ ...valid, budget: Number.NaN }).budget).toBe('validation.budgetNumber')
  })

  it('rejeita volta antes da ida', () => {
    expect(errorsOf({ ...valid, endDate: '2027-06-30' }).endDate).toBe('validation.endBeforeStart')
  })

  it('mostra erro de datas mesmo com outros campos inválidos', () => {
    const errors = errorsOf({ ...valid, name: '', endDate: '2027-06-01' })
    expect(errors.name).toBe('validation.nameMin')
    expect(errors.endDate).toBe('validation.endBeforeStart')
  })

  it('limita a viagem a 60 dias', () => {
    expect(errorsOf({ ...valid, endDate: '2027-09-30' }).endDate).toBe('validation.tooLong')
    expect(tripSchema.safeParse({ ...valid, endDate: '2027-08-29' }).success).toBe(true)
  })

  it('rejeita datas inválidas e moedas desconhecidas', () => {
    const errors = errorsOf({ ...valid, startDate: '2027-02-31', currency: 'XYZ' })
    expect(errors.startDate).toBe('validation.dateInvalid')
    expect(errors.currency).toBeDefined()
  })
})

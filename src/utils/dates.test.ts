import { describe, expect, it } from 'vitest'
import { daysUntil, formatDate, isValidISODate, tripDays, tripLength, tripStatus } from './dates'

describe('dates', () => {
  it('valida datas ISO reais', () => {
    expect(isValidISODate('2027-02-28')).toBe(true)
    expect(isValidISODate('2027-02-30')).toBe(false)
    expect(isValidISODate('28/02/2027')).toBe(false)
    expect(isValidISODate('')).toBe(false)
  })

  it('conta os dias da viagem incluindo ida e volta', () => {
    expect(tripLength('2027-01-01', '2027-01-01')).toBe(1)
    expect(tripLength('2027-01-01', '2027-01-05')).toBe(5)
    expect(tripLength('2027-01-05', '2027-01-01')).toBe(-3)
  })

  it('lista cada dia, atravessando a virada de mês e ano', () => {
    expect(tripDays('2026-12-30', '2027-01-02')).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ])
    expect(tripDays('2027-01-05', '2027-01-01')).toEqual([])
  })

  it('calcula dias restantes e status da viagem', () => {
    const today = new Date(2027, 0, 10)
    expect(daysUntil('2027-01-15', today)).toBe(5)
    expect(daysUntil('2027-01-08', today)).toBe(-2)
    expect(tripStatus('2027-01-15', '2027-01-20', today)).toBe('upcoming')
    expect(tripStatus('2027-01-08', '2027-01-12', today)).toBe('ongoing')
    expect(tripStatus('2027-01-01', '2027-01-05', today)).toBe('finished')
  })

  it('formata datas no idioma escolhido sem deslocar o fuso', () => {
    expect(formatDate('2027-01-02', 'pt-BR')).toBe('02 de jan. de 2027')
    expect(formatDate('2027-01-02', 'en-US')).toBe('Jan 02, 2027')
  })
})

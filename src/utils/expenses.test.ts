import { describe, expect, it } from 'vitest'
import type { Expense } from '../types'
import { budgetStatus, dailyAllowance, totalSpent, totalsByCategory } from './expenses'

const exp = (amount: number, category: Expense['category'] = 'outros'): Expense => ({
  id: String(Math.random()),
  description: 'x',
  amount,
  category,
  date: '2027-01-01',
})

describe('expenses', () => {
  it('soma gastos sem erro de ponto flutuante', () => {
    expect(totalSpent([exp(0.1), exp(0.2)])).toBe(0.3)
    expect(totalSpent([])).toBe(0)
  })

  it('agrupa por categoria com todas as categorias zeradas por padrão', () => {
    const totals = totalsByCategory([exp(100, 'hospedagem'), exp(50, 'hospedagem'), exp(30, 'compras')])
    expect(totals.hospedagem).toBe(150)
    expect(totals.compras).toBe(30)
    expect(totals.transporte).toBe(0)
    expect(Object.keys(totals)).toHaveLength(6)
  })

  it('indica orçamento ok, em alerta (80%+) e estourado', () => {
    expect(budgetStatus(1000, [exp(500)])).toEqual({ spent: 500, remaining: 500, percent: 50, level: 'ok' })
    expect(budgetStatus(1000, [exp(800)]).level).toBe('warning')
    const over = budgetStatus(1000, [exp(1250)])
    expect(over.level).toBe('over')
    expect(over.remaining).toBe(-250)
    expect(over.percent).toBe(125)
  })

  it('não divide por zero com orçamento zerado', () => {
    expect(budgetStatus(0, []).percent).toBe(0)
  })

  it('calcula a média diária disponível', () => {
    expect(dailyAllowance(1000, 4)).toBe(250)
    expect(dailyAllowance(100, 3)).toBe(33.33)
    expect(dailyAllowance(-10, 3)).toBe(0)
    expect(dailyAllowance(100, 0)).toBe(0)
  })
})

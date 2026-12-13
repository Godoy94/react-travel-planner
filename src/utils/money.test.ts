import { describe, expect, it } from 'vitest'
import { formatCurrency, formatPercent, roundMoney } from './money'

describe('money', () => {
  it('formata moeda em pt-BR e en-US', () => {
    expect(formatCurrency(1234.5, 'BRL')).toMatch(/R\$\s1\.234,50/)
    expect(formatCurrency(1234.5, 'USD', 'en-US')).toBe('$1,234.50')
    expect(formatCurrency(10, 'EUR')).toMatch(/€/)
  })

  it('arredonda valores monetários', () => {
    expect(roundMoney(1.005)).toBe(1.01)
    expect(roundMoney(0.1 + 0.2)).toBe(0.3)
  })

  it('formata percentual conforme o idioma', () => {
    expect(formatPercent(73.6)).toMatch(/73,6\s?%/)
    expect(formatPercent(73.6, 'en-US')).toBe('73.6%')
  })
})

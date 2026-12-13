import { describe, expect, it, vi } from 'vitest'
import { convert, fetchRates, mockRates, RATES_API } from './currency'

function jsonResponse(body: unknown, ok = true, status = 200) {
  return { ok, status, json: () => Promise.resolve(body) } as Response
}

describe('fetchRates', () => {
  it('usa a API pública e filtra as moedas suportadas', async () => {
    const fetcher = vi.fn().mockResolvedValue(
      jsonResponse({
        result: 'success',
        base_code: 'BRL',
        time_last_update_utc: 'Sun, 13 Dec 2026 00:02:31 +0000',
        rates: { BRL: 1, USD: 0.2, EUR: 0.18, XAU: 0.0001 },
      }),
    )
    const result = await fetchRates('BRL', fetcher)
    expect(fetcher).toHaveBeenCalledWith(`${RATES_API}/BRL`, expect.any(Object))
    expect(result.source).toBe('api')
    expect(result.rates).toEqual({ BRL: 1, USD: 0.2, EUR: 0.18 })
    expect(result.updatedAt).toBe('2026-12-13T00:02:31.000Z')
  })

  it('cai para dados mock em erro de rede', async () => {
    const result = await fetchRates('USD', vi.fn().mockRejectedValue(new Error('offline')))
    expect(result.source).toBe('mock')
    expect(result.base).toBe('USD')
    expect(result.rates.USD).toBe(1)
  })

  it('cai para dados mock em HTTP de erro ou resposta inválida', async () => {
    expect((await fetchRates('BRL', vi.fn().mockResolvedValue(jsonResponse({}, false, 500)))).source).toBe('mock')
    expect(
      (await fetchRates('BRL', vi.fn().mockResolvedValue(jsonResponse({ result: 'error' })))).source,
    ).toBe('mock')
  })
})

describe('convert', () => {
  const rates = { base: 'BRL' as const, rates: { BRL: 1, USD: 0.2, EUR: 0.16 }, updatedAt: '', source: 'api' as const }

  it('converte a partir da moeda base e entre moedas cruzadas', () => {
    expect(convert(100, 'BRL', 'USD', rates)).toBe(20)
    expect(convert(20, 'USD', 'BRL', rates)).toBe(100)
    expect(convert(20, 'USD', 'EUR', rates)).toBe(16)
  })

  it('retorna o mesmo valor para a mesma moeda e null sem cotação', () => {
    expect(convert(42.123, 'EUR', 'EUR', rates)).toBe(42.12)
    expect(convert(10, 'BRL', 'JPY', rates)).toBeNull()
  })

  it('gera cotações mock coerentes para qualquer base', () => {
    const eur = mockRates('EUR')
    expect(eur.rates.EUR).toBe(1)
    expect(convert(100, 'EUR', 'BRL', eur)).toBeGreaterThan(500)
  })
})

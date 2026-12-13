import type { CurrencyCode, RatesResult } from '../types'
import { CURRENCIES, roundMoney } from '../utils/money'

/** API pública e gratuita, sem chave: https://www.exchangerate-api.com/docs/free */
export const RATES_API = 'https://open.er-api.com/v6/latest'

/** Cotações aproximadas em relação a 1 BRL, usadas quando a API está indisponível. */
export const MOCK_RATES_BRL: Record<CurrencyCode, number> = {
  BRL: 1,
  USD: 0.18,
  EUR: 0.17,
  GBP: 0.14,
  ARS: 180,
  CLP: 170,
  JPY: 27,
}

/** Reconstrói as cotações mock para qualquer moeda base. */
export function mockRates(base: CurrencyCode): RatesResult {
  const baseInBrl = MOCK_RATES_BRL[base]
  const rates = Object.fromEntries(
    CURRENCIES.map((code) => [code, MOCK_RATES_BRL[code] / baseInBrl]),
  ) as Record<CurrencyCode, number>
  return { base, rates, updatedAt: new Date().toISOString(), source: 'mock' }
}

interface ErApiResponse {
  result: string
  base_code: string
  time_last_update_utc?: string
  rates: Record<string, number>
}

/**
 * Busca cotações na API pública; em caso de erro de rede, timeout ou
 * resposta inválida, devolve dados mock para o app continuar funcionando offline.
 */
export async function fetchRates(
  base: CurrencyCode,
  fetcher: typeof fetch = fetch,
  timeoutMs = 6000,
): Promise<RatesResult> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetcher(`${RATES_API}/${base}`, { signal: controller.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = (await response.json()) as ErApiResponse
    if (data.result !== 'success' || !data.rates) throw new Error('Resposta inválida')
    const rates: Partial<Record<CurrencyCode, number>> = {}
    for (const code of CURRENCIES) {
      if (typeof data.rates[code] === 'number') rates[code] = data.rates[code]
    }
    const updatedAt = data.time_last_update_utc
      ? new Date(data.time_last_update_utc).toISOString()
      : new Date().toISOString()
    return { base, rates, updatedAt, source: 'api' }
  } catch {
    return mockRates(base)
  } finally {
    clearTimeout(timer)
  }
}

/** Converte um valor usando cotações com base em `rates.base`. */
export function convert(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  result: RatesResult,
): number | null {
  if (from === to) return roundMoney(amount)
  const fromRate = from === result.base ? 1 : result.rates[from]
  const toRate = to === result.base ? 1 : result.rates[to]
  if (!fromRate || !toRate) return null
  return roundMoney((amount / fromRate) * toRate)
}

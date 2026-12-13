import type { CurrencyCode } from '../types'

export const CURRENCIES: CurrencyCode[] = ['BRL', 'USD', 'EUR', 'GBP', 'ARS', 'CLP', 'JPY']

export function formatCurrency(value: number, currency: CurrencyCode, locale = 'pt-BR'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value)
}

/** Arredonda para 2 casas evitando erros de ponto flutuante (0.1 + 0.2). */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

/** Formata percentual no padrão do idioma (ex.: 73,6% em pt-BR). */
export function formatPercent(value: number, locale = 'pt-BR'): string {
  return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(value / 100)
}

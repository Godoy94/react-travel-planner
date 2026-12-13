export type CurrencyCode = 'BRL' | 'USD' | 'EUR' | 'GBP' | 'ARS' | 'CLP' | 'JPY'

export type ExpenseCategory =
  | 'hospedagem'
  | 'transporte'
  | 'alimentacao'
  | 'passeios'
  | 'compras'
  | 'outros'

export interface Activity {
  id: string
  title: string
  time?: string
  place?: string
  done: boolean
}

export interface Expense {
  id: string
  description: string
  amount: number
  category: ExpenseCategory
  date: string
}

export interface PackingItem {
  id: string
  label: string
  packed: boolean
}

export interface Trip {
  id: string
  name: string
  destination: string
  startDate: string
  endDate: string
  budget: number
  currency: CurrencyCode
  notes?: string
  createdAt: string
  /** Atividades indexadas pela data ISO (yyyy-mm-dd) do dia da viagem. */
  itinerary: Record<string, Activity[]>
  expenses: Expense[]
  packing: PackingItem[]
}

export type TripInput = Pick<
  Trip,
  'name' | 'destination' | 'startDate' | 'endDate' | 'budget' | 'currency' | 'notes'
>

export type Language = 'pt-BR' | 'en'

export interface RatesResult {
  base: CurrencyCode
  rates: Partial<Record<CurrencyCode, number>>
  updatedAt: string
  source: 'api' | 'mock'
}

import type { Expense, ExpenseCategory } from '../types'
import { roundMoney } from './money'

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'hospedagem',
  'transporte',
  'alimentacao',
  'passeios',
  'compras',
  'outros',
]

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  hospedagem: '#0f766e',
  transporte: '#2563eb',
  alimentacao: '#ea580c',
  passeios: '#9333ea',
  compras: '#db2777',
  outros: '#64748b',
}

export function totalSpent(expenses: Expense[]): number {
  return roundMoney(expenses.reduce((sum, e) => sum + e.amount, 0))
}

export function totalsByCategory(expenses: Expense[]): Record<ExpenseCategory, number> {
  const totals = Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c, 0])) as Record<
    ExpenseCategory,
    number
  >
  for (const expense of expenses) {
    totals[expense.category] = roundMoney(totals[expense.category] + expense.amount)
  }
  return totals
}

export type BudgetLevel = 'ok' | 'warning' | 'over'

export interface BudgetStatus {
  spent: number
  remaining: number
  percent: number
  level: BudgetLevel
}

/** Resumo do orçamento: alerta a partir de 80% e estouro acima de 100%. */
export function budgetStatus(budget: number, expenses: Expense[]): BudgetStatus {
  const spent = totalSpent(expenses)
  const remaining = roundMoney(budget - spent)
  const percent = budget > 0 ? Math.round((spent / budget) * 1000) / 10 : 0
  const level: BudgetLevel = spent > budget ? 'over' : percent >= 80 ? 'warning' : 'ok'
  return { spent, remaining, percent, level }
}

/** Média de gasto diário disponível para os dias restantes. */
export function dailyAllowance(remaining: number, daysLeft: number): number {
  if (daysLeft <= 0 || remaining <= 0) return 0
  return roundMoney(remaining / daysLeft)
}

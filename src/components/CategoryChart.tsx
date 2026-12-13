import { useTranslation } from 'react-i18next'
import type { CurrencyCode, ExpenseCategory } from '../types'
import { CATEGORY_COLORS, EXPENSE_CATEGORIES } from '../utils/expenses'
import { formatCurrency } from '../utils/money'
import { useLocale } from '../hooks/useLocale'

interface CategoryChartProps {
  totals: Record<ExpenseCategory, number>
  budget: number
  currency: CurrencyCode
}

const ROW = 38
const LABEL_W = 110
const WIDTH = 520

/**
 * Gráfico de barras horizontais em SVG puro (sem biblioteca), com a linha
 * do orçamento como referência. Uma tabela oculta descreve os mesmos dados
 * para leitores de tela.
 */
export function CategoryChart({ totals, budget, currency }: CategoryChartProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const max = Math.max(budget, ...Object.values(totals), 1)
  const plotW = WIDTH - LABEL_W - 20
  const height = EXPENSE_CATEGORIES.length * ROW + 30
  const budgetX = LABEL_W + (budget / max) * plotW

  return (
    <figure className="chart">
      <figcaption className="card__title">{t('expenses.chartTitle')}</figcaption>
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        role="img"
        aria-labelledby="chart-title chart-desc"
        className="chart__svg"
      >
        <title id="chart-title">{t('expenses.chartTitle')}</title>
        <desc id="chart-desc">{t('expenses.chartDesc')}</desc>
        {EXPENSE_CATEGORIES.map((category, i) => {
          const value = totals[category]
          const w = (value / max) * plotW
          const y = i * ROW + 8
          return (
            <g key={category} data-testid={`bar-${category}`}>
              <text x={LABEL_W - 8} y={y + 17} textAnchor="end" className="chart__label">
                {t(`expenses.categories.${category}`)}
              </text>
              <rect x={LABEL_W} y={y} width={plotW} height={24} rx={6} className="chart__track" />
              <rect x={LABEL_W} y={y} width={Math.max(w, value > 0 ? 3 : 0)} height={24} rx={6} fill={CATEGORY_COLORS[category]} />
              {value > 0 && (
                <text
                  x={w > plotW * 0.6 ? LABEL_W + w - 6 : LABEL_W + w + 6}
                  y={y + 17}
                  textAnchor={w > plotW * 0.6 ? 'end' : 'start'}
                  className={w > plotW * 0.6 ? 'chart__value chart__value--inside' : 'chart__value'}
                >
                  {formatCurrency(value, currency, locale)}
                </text>
              )}
            </g>
          )
        })}
        {budget > 0 && (
          <g>
            <line x1={budgetX} x2={budgetX} y1={2} y2={height - 22} className="chart__budget" />
            <text x={budgetX} y={height - 6} textAnchor="end" className="chart__budget-label">
              {t('expenses.budgetLine')}: {formatCurrency(budget, currency, locale)}
            </text>
          </g>
        )}
      </svg>
      <table className="sr-only">
        <caption>{t('expenses.chartTitle')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('expenses.category')}</th>
            <th scope="col">{t('expenses.amount')}</th>
          </tr>
        </thead>
        <tbody>
          {EXPENSE_CATEGORIES.map((category) => (
            <tr key={category}>
              <th scope="row">{t(`expenses.categories.${category}`)}</th>
              <td>{formatCurrency(totals[category], currency, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

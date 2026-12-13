import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { renderApp } from '../test/utils'

describe('Abas da viagem', () => {
  it('segue o padrão WAI-ARIA com navegação por setas', async () => {
    const { user } = renderApp('/viagens/demo-lisboa')
    const roteiro = screen.getByRole('tab', { name: /Roteiro/ })
    expect(roteiro).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName(/Roteiro/)

    roteiro.focus()
    await user.keyboard('{ArrowRight}')
    const gastos = screen.getByRole('tab', { name: /Gastos/ })
    expect(gastos).toHaveFocus()
    expect(gastos).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('Gastos registrados')).toBeInTheDocument()

    await user.keyboard('{End}')
    expect(screen.getByRole('tab', { name: /Câmbio/ })).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: /Roteiro/ })).toHaveFocus()
  })
})

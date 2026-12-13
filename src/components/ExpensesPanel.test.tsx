import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { renderApp } from '../test/utils'

describe('ExpensesPanel', () => {
  it('mostra resumo do orçamento e gráfico acessível', () => {
    renderApp('/viagens/demo-lisboa?aba=gastos')
    expect(screen.getByTestId('spent')).toHaveTextContent('R$ 8.830,00')
    expect(screen.getByTestId('remaining')).toHaveTextContent('R$ 3.170,00')
    expect(screen.getByText('Dentro do orçamento')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Gastos por categoria/ })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Gastos por categoria' })).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: /73,6\s?% do orçamento/ })).toHaveAttribute('aria-valuenow', '74')
  })

  it('valida o formulário e adiciona gasto que estoura o orçamento', async () => {
    const { user } = renderApp('/viagens/demo-lisboa?aba=gastos')
    await user.click(screen.getByRole('button', { name: 'Adicionar gasto' }))
    expect(screen.getByText('Informe a descrição.')).toBeInTheDocument()
    expect(screen.getByText('Informe um valor maior que zero.')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Descrição'), 'Cruzeiro no Douro')
    await user.type(screen.getByLabelText(/Valor/), '3500,50')
    await user.selectOptions(screen.getByLabelText('Categoria'), 'passeios')
    await user.click(screen.getByRole('button', { name: 'Adicionar gasto' }))

    expect(screen.getByText('Cruzeiro no Douro')).toBeInTheDocument()
    expect(screen.getByText('Orçamento estourado')).toBeInTheDocument()
    expect(screen.getByText('Acima do orçamento')).toBeInTheDocument()
    expect(screen.getByTestId('remaining')).toHaveTextContent('R$ 330,50')
  })

  it('remove um gasto', async () => {
    const { user } = renderApp('/viagens/demo-lisboa?aba=gastos')
    await user.click(screen.getByRole('button', { name: 'Remover gasto Lembrancinhas' }))
    expect(screen.queryByText('Lembrancinhas')).not.toBeInTheDocument()
    expect(screen.getByTestId('spent')).toHaveTextContent('R$ 8.570,00')
  })
})

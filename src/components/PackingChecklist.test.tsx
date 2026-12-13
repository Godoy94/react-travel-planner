import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { renderApp } from '../test/utils'

describe('PackingChecklist', () => {
  it('mostra o progresso e marca itens', async () => {
    const { user } = renderApp('/viagens/demo-lisboa?aba=bagagem')
    expect(screen.getAllByText('2 de 5 itens prontos')[0]).toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: 'Casaco leve' }))
    expect(screen.getAllByText('3 de 5 itens prontos')[0]).toBeInTheDocument()
  })

  it('adiciona item, sugere essenciais sem duplicar e remove', async () => {
    const { user } = renderApp('/viagens/demo-lisboa?aba=bagagem')
    expect(screen.getByRole('button', { name: 'Adicionar' })).toBeDisabled()
    await user.type(screen.getByLabelText('Novo item'), 'Guarda-chuva{Enter}')
    expect(screen.getByRole('checkbox', { name: 'Guarda-chuva' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Sugerir itens essenciais/ }))
    expect(screen.getAllByRole('checkbox', { name: 'Passaporte' })).toHaveLength(1)
    expect(screen.getByRole('checkbox', { name: 'Escova de dentes' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remover Guarda-chuva' }))
    expect(screen.queryByRole('checkbox', { name: 'Guarda-chuva' })).not.toBeInTheDocument()
  })

  it('comemora quando tudo está pronto', async () => {
    const { user } = renderApp('/viagens/demo-lisboa?aba=bagagem')
    for (const name of ['Casaco leve', 'Tênis confortável', 'Seguro-viagem impresso']) {
      await user.click(screen.getByRole('checkbox', { name }))
    }
    expect(screen.getByText(/Tudo pronto!/)).toBeInTheDocument()
  })
})

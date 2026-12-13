import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { renderApp } from '../test/utils'
import { useTripStore } from '../store/useTripStore'

describe('páginas', () => {
  it('lista viagens e filtra pela busca', async () => {
    const { user } = renderApp('/')
    expect(screen.getByRole('heading', { name: 'Minhas viagens' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Férias em Portugal' })).toBeInTheDocument()
    await user.type(screen.getByLabelText('Buscar por nome ou destino'), 'japão')
    expect(screen.getByText('Nenhuma viagem encontrada para "japão".')).toBeInTheDocument()
    await user.clear(screen.getByLabelText('Buscar por nome ou destino'))
    await user.type(screen.getByLabelText('Buscar por nome ou destino'), 'porto')
    expect(screen.getByRole('link', { name: 'Férias em Portugal' })).toBeInTheDocument()
  })

  it('mostra estado vazio sem viagens', () => {
    useTripStore.setState({ trips: [] })
    renderApp('/')
    expect(screen.getByText('Nenhuma viagem por aqui ainda.')).toBeInTheDocument()
  })

  it('cria uma viagem e abre o detalhe', async () => {
    const { user } = renderApp('/viagens/nova')
    await user.type(screen.getByLabelText('Nome da viagem'), 'Neve em Bariloche')
    await user.type(screen.getByLabelText('Destino'), 'Bariloche, Argentina')
    await user.type(screen.getByLabelText('Data de ida'), '2027-07-10')
    await user.type(screen.getByLabelText('Data de volta'), '2027-07-14')
    await user.type(screen.getByLabelText('Orçamento'), '9000')
    await user.click(screen.getByRole('button', { name: 'Criar viagem' }))
    expect(await screen.findByRole('heading', { name: 'Neve em Bariloche' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Dia \d/ })).toHaveLength(5)
    expect(useTripStore.getState().trips).toHaveLength(2)
  })

  it('edita uma viagem existente', async () => {
    const { user } = renderApp('/viagens/demo-lisboa/editar')
    const name = screen.getByLabelText('Nome da viagem')
    expect(name).toHaveValue('Férias em Portugal')
    await user.clear(name)
    await user.type(name, 'Portugal em família')
    await user.click(screen.getByRole('button', { name: 'Salvar viagem' }))
    expect(await screen.findByRole('heading', { name: 'Portugal em família' })).toBeInTheDocument()
  })

  it('exclui a viagem após confirmação', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const { user } = renderApp('/viagens/demo-lisboa')
    await user.click(screen.getByRole('button', { name: 'Excluir viagem' }))
    expect(await screen.findByText('Nenhuma viagem por aqui ainda.')).toBeInTheDocument()
  })

  it('mostra não encontrado para viagem ou rota inexistente', () => {
    renderApp('/viagens/nao-existe')
    expect(screen.getByRole('heading', { name: 'Viagem não encontrada.' })).toBeInTheDocument()
  })

  it('troca o idioma da interface para inglês', async () => {
    const { user } = renderApp('/')
    await user.click(screen.getByRole('button', { name: /English/ }))
    expect(screen.getByRole('heading', { name: 'My trips' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /English/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('link', { name: 'New trip', current: false })).toBeInTheDocument()
  })

  it('abre o conversor de câmbio pela navegação', async () => {
    const { user } = renderApp('/')
    await user.click(screen.getByRole('link', { name: 'Câmbio' }))
    expect(screen.getByRole('heading', { name: 'Conversor de moedas' })).toBeInTheDocument()
    expect(await screen.findByTestId('conversion-result')).toBeInTheDocument()
  })
})

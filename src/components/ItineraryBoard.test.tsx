import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { renderApp } from '../test/utils'
import { useTripStore } from '../store/useTripStore'

const titles = () =>
  Array.from(document.querySelectorAll('.activity-list .activity__title')).map((el) => el.textContent)

describe('ItineraryBoard', () => {
  it('lista as atividades do primeiro dia em ordem', () => {
    renderApp('/viagens/demo-lisboa')
    expect(screen.getByRole('heading', { name: 'Férias em Portugal' })).toBeInTheDocument()
    expect(titles()).toEqual(['Check-in no hotel em Alfama', 'Pôr do sol no Miradouro da Graça', 'Jantar com fado'])
  })

  it('reordena pelos botões de teclado e anuncia a mudança', async () => {
    const { user } = renderApp('/viagens/demo-lisboa')
    await user.click(screen.getByRole('button', { name: 'Mover Jantar com fado para cima' }))
    expect(titles()).toEqual(['Check-in no hotel em Alfama', 'Jantar com fado', 'Pôr do sol no Miradouro da Graça'])
    expect(screen.getByText('Jantar com fado movida para a posição 2.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mover Check-in no hotel em Alfama para cima' })).toBeDisabled()
  })

  it('tem alça de arrastar acessível por teclado (dnd-kit)', () => {
    renderApp('/viagens/demo-lisboa')
    const handle = screen.getByRole('button', { name: 'Arrastar Jantar com fado' })
    expect(handle).toHaveAttribute('aria-roledescription', 'sortable')
    expect(handle).toHaveAttribute('tabindex', '0')
  })

  it('valida e adiciona atividade no dia selecionado', async () => {
    const { user } = renderApp('/viagens/demo-lisboa')
    await user.click(screen.getByRole('button', { name: /Dia 4/ }))
    expect(screen.getByText(/Nenhuma atividade neste dia/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Adicionar atividade' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Informe a atividade.')

    await user.type(screen.getByLabelText('Atividade'), 'Livraria Lello')
    await user.type(screen.getByLabelText('Local'), 'Porto')
    await user.click(screen.getByRole('button', { name: 'Adicionar atividade' }))
    expect(screen.getByText('Livraria Lello')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Dia 4/ })).toHaveTextContent('1 atividade')
  })

  it('marca como feita e remove atividade', async () => {
    const { user } = renderApp('/viagens/demo-lisboa')
    await user.click(screen.getByRole('checkbox', { name: 'Marcar Jantar com fado como feita' }))
    const day = Object.values(useTripStore.getState().trips[0].itinerary)[0]
    expect(day.find((a) => a.title === 'Jantar com fado')?.done).toBe(true)
    await user.click(screen.getByRole('button', { name: 'Remover Jantar com fado' }))
    expect(screen.queryByText('Jantar com fado')).not.toBeInTheDocument()
  })
})

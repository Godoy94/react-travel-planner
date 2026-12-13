import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TripForm } from './TripForm'

function setup() {
  const onSubmit = vi.fn()
  const user = userEvent.setup()
  render(<TripForm submitLabel="Criar viagem" onSubmit={onSubmit} />)
  return { user, onSubmit }
}

describe('TripForm', () => {
  it('mostra erros acessíveis ao enviar vazio', async () => {
    const { user, onSubmit } = setup()
    await user.click(screen.getByRole('button', { name: 'Criar viagem' }))
    expect(await screen.findByText('Corrija os campos destacados.')).toBeInTheDocument()
    const name = screen.getByLabelText('Nome da viagem')
    expect(name).toHaveAttribute('aria-invalid', 'true')
    expect(name).toHaveAccessibleDescription('Informe um nome com pelo menos 3 caracteres.')
    expect(screen.getByText('Informe o orçamento.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('valida volta antes da ida', async () => {
    const { user } = setup()
    await user.type(screen.getByLabelText('Data de ida'), '2027-05-10')
    await user.type(screen.getByLabelText('Data de volta'), '2027-05-01')
    await user.click(screen.getByRole('button', { name: 'Criar viagem' }))
    expect(await screen.findByText('A volta deve ser no mesmo dia ou depois da ida.')).toBeInTheDocument()
  })

  it('envia dados válidos normalizados e mostra a duração', async () => {
    const { user, onSubmit } = setup()
    await user.type(screen.getByLabelText('Nome da viagem'), '  Mochilão Andino ')
    await user.type(screen.getByLabelText('Destino'), 'Cusco, Peru')
    await user.type(screen.getByLabelText('Data de ida'), '2027-05-01')
    await user.type(screen.getByLabelText('Data de volta'), '2027-05-10')
    expect(screen.getByText('Duração: 10 dias')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Orçamento'), '7500')
    await user.selectOptions(screen.getByLabelText('Moeda'), 'USD')
    await user.click(screen.getByRole('button', { name: 'Criar viagem' }))
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Mochilão Andino',
      destination: 'Cusco, Peru',
      startDate: '2027-05-01',
      endDate: '2027-05-10',
      budget: 7500,
      currency: 'USD',
      notes: undefined,
    })
  })
})

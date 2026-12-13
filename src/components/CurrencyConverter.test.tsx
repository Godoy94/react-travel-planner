import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CurrencyConverter } from './CurrencyConverter'

describe('CurrencyConverter', () => {
  it('usa cotações mock quando a API falha', async () => {
    render(<CurrencyConverter defaultFrom="BRL" defaultTo="USD" defaultAmount={100} />)
    expect(await screen.findByTestId('conversion-result')).toHaveTextContent('US$ 18,00')
    expect(screen.getByText(/usando cotações aproximadas/)).toBeInTheDocument()
  })

  it('converte com dados da API, recalcula ao digitar e inverte moedas', async () => {
    const fetchMock = vi.fn((url: string) =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve(
            url.endsWith('/BRL')
              ? { result: 'success', base_code: 'BRL', rates: { BRL: 1, EUR: 0.16 } }
              : { result: 'success', base_code: 'EUR', rates: { EUR: 1, BRL: 6.25 } },
          ),
      }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    render(<CurrencyConverter defaultFrom="BRL" defaultTo="EUR" defaultAmount={100} />)

    expect(await screen.findByTestId('conversion-result')).toHaveTextContent('16,00')
    expect(screen.getByText(/open\.er-api\.com/)).toBeInTheDocument()

    const amount = screen.getByLabelText('Valor')
    await user.clear(amount)
    await user.type(amount, '250')
    expect(screen.getByTestId('conversion-result')).toHaveTextContent('40,00')

    await user.click(screen.getByRole('button', { name: 'Inverter moedas' }))
    expect(screen.getByLabelText('De')).toHaveValue('EUR')
    expect(await screen.findByText(/1 EUR = 6,25 BRL/)).toBeInTheDocument()
    expect(screen.getByTestId('conversion-result')).toHaveTextContent('R$ 1.562,50')
  })
})

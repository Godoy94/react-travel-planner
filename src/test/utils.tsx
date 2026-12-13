import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import userEvent from '@testing-library/user-event'
import { AppRoutes } from '../App'

export function renderWithRouter(ui: ReactElement, route = '/') {
  return {
    user: userEvent.setup(),
    ...render(<MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>),
  }
}

export function renderApp(route = '/') {
  return renderWithRouter(<AppRoutes />, route)
}

import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import i18n from '../i18n'
import { useTripStore } from '../store/useTripStore'
import { createDemoTrip } from '../data/demo'

beforeEach(async () => {
  localStorage.clear()
  await i18n.changeLanguage('pt-BR')
  useTripStore.setState({ trips: [createDemoTrip()] })
  // Sem rede nos testes: a API de câmbio falha e o app usa as cotações mock.
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

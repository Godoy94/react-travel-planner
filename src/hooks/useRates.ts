import { useCallback, useEffect, useState } from 'react'
import { fetchRates } from '../services/currency'
import type { CurrencyCode, RatesResult } from '../types'

interface UseRates {
  data: RatesResult | null
  loading: boolean
  refresh: () => void
}

/** Carrega cotações para a moeda base, refazendo a busca quando ela muda. */
export function useRates(base: CurrencyCode): UseRates {
  const [data, setData] = useState<RatesResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    fetchRates(base).then((result) => {
      if (!active) return
      setData(result)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [base, version])

  const refresh = useCallback(() => {
    setLoading(true)
    setVersion((v) => v + 1)
  }, [])

  return { data, loading, refresh }
}

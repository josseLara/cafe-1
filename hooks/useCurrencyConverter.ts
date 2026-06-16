'use client'

import { useState, useEffect, useCallback } from 'react'
import { getExchangeRates, convertUSDtoARS, convertARStoUSD, formatARS, formatUSD } from '@/lib/currency-converter'

interface UseCurrencyConverterReturn {
  usdToArs: number | null
  arsToUsd: number | null
  loading: boolean
  error: string | null
  lastUpdated: Date | null
  convertUSDtoARS: (amount: number) => Promise<number>
  convertARStoUSD: (amount: number) => Promise<number>
  formatARS: (amount: number) => string
  formatUSD: (amount: number) => string
  refresh: () => Promise<void>
}

export function useCurrencyConverter(): UseCurrencyConverterReturn {
  const [usdToArs, setUsdToArs] = useState<number | null>(null)
  const [arsToUsd, setArsToUsd] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const loadRates = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const rates = await getExchangeRates()
      setUsdToArs(rates.usdToArs)
      setArsToUsd(rates.arsToUsd)
      setLastUpdated(rates.lastUpdated)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al obtener tasas de cambio')
      console.error('Error loading exchange rates:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRates()
  }, [loadRates])

  const handleConvertUSDtoARS = useCallback(async (amount: number) => {
    const result = await convertUSDtoARS(amount)
    return result.amount
  }, [])

  const handleConvertARStoUSD = useCallback(async (amount: number) => {
    const result = await convertARStoUSD(amount)
    return result.amount
  }, [])

  return {
    usdToArs,
    arsToUsd,
    loading,
    error,
    lastUpdated,
    convertUSDtoARS: handleConvertUSDtoARS,
    convertARStoUSD: handleConvertARStoUSD,
    formatARS,
    formatUSD,
    refresh: loadRates,
  }
}
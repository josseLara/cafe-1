'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

interface UsePollingOptions {
  interval?: number // milisegundos
  enabled?: boolean
  immediate?: boolean
  onError?: (error: Error) => void
  onSuccess?: (data: any) => void
}

export function usePolling<T>(
  fetchFn: () => Promise<T>,
  options: UsePollingOptions = {}
) {
  const { 
    interval = 5000, 
    enabled = true, 
    immediate = true,
    onError, 
    onSuccess 
  } = options
  
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const isMountedRef = useRef(true)

  const fetchData = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true)
    
    try {
      const result = await fetchFn()
      if (isMountedRef.current) {
        setData(result)
        setError(null)
        setLastUpdate(new Date())
        onSuccess?.(result)
      }
      return result
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Error fetching data')
      if (isMountedRef.current) {
        setError(error)
        onError?.(error)
      }
      throw error
    } finally {
      if (isMountedRef.current && showLoading) {
        setLoading(false)
      }
    }
  }, [fetchFn, onError, onSuccess])

  useEffect(() => {
    isMountedRef.current = true
    
    if (!enabled) return

    if (immediate) {
      fetchData(true)
    }

    intervalRef.current = setInterval(() => {
      if (isMountedRef.current) {
        fetchData(false) // Recargar en segundo plano sin mostrar loading
      }
    }, interval)

    return () => {
      isMountedRef.current = false
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [fetchData, interval, enabled, immediate])

  return { 
    data, 
    loading, 
    error, 
    lastUpdate,
    refetch: () => fetchData(true) 
  }
}
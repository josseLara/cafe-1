// hooks/useApi.ts
import { useCallback } from 'react'
import { httpClient, HttpOptions } from '@/lib/api/http-client'

export function useApi() {
  const get = useCallback(async <T = any>(endpoint: string, options?: HttpOptions) => {
    return httpClient.get<T>(endpoint, options)
  }, [])

  const post = useCallback(async <T = any>(endpoint: string, data?: any, options?: HttpOptions) => {
    return httpClient.post<T>(endpoint, data, options)
  }, [])

  const put = useCallback(async <T = any>(endpoint: string, data?: any, options?: HttpOptions) => {
    return httpClient.put<T>(endpoint, data, options)
  }, [])

  const patch = useCallback(async <T = any>(endpoint: string, data?: any, options?: HttpOptions) => {
    return httpClient.patch<T>(endpoint, data, options)
  }, [])

  const del = useCallback(async <T = any>(endpoint: string, options?: HttpOptions) => {
    return httpClient.delete<T>(endpoint, options)
  }, [])

  return { get, post, put, patch, delete: del }
}
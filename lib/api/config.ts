// lib/api/config.ts
export const API_CONFIG = {
    BASE_URL: process.env.NEXT_PUBLIC_API_URL || '',
    API_PREFIX: `/api/${process.env.NEXT_PUBLIC_API_VERSION || 'v1'}`,
    TIMEOUT: 30000,
    RETRY_COUNT: 1,
    SHOW_TOAST: true,
}
export const SOCKET_ENDPOINT = `${API_CONFIG.BASE_URL}/sync`;
export const STRIPE_PUBLIC_KEY = process.env.NEXT_PUBLIC_STRIPE_KEY ?? '';

export const getFullEndpoint = (endpoint: string): string => {
  // Si el endpoint ya incluye /api, no agregar prefijo
  if (endpoint.startsWith('/api/')) {
    return endpoint
  }
  // Si el endpoint ya incluye el prefijo completo
  if (endpoint.startsWith(API_CONFIG.API_PREFIX)) {
    return endpoint
  }
  // Construir endpoint completo
  return `${API_CONFIG.API_PREFIX}${endpoint}`
}
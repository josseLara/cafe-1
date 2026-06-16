// Interfaz para la respuesta de la API
interface ExchangeRateResponse {
  success: boolean
  rates?: Record<string, number>
  error?: string
  timestamp?: number
  base?: string
}

// URLs de APIs gratuitas (sin API key requerida)
const API_URLS = {
  // API de budjet.org - Sin límites, sin API key
  BUDJET: 'https://api.budjet.org/fiat',
  // exchangerate.host - Gratis, sin API key
  EXCHANGE_RATE_HOST: 'https://api.exchangerate.host/latest',
  // Frankfurter - Basado en datos del BCE
  FRANKFURTER: 'https://api.frankfurter.app/latest',
}

// Cache para evitar muchas peticiones
let cachedRates: {
  usdToArs: number | null
  arsToUsd: number | null
  timestamp: number | null
  lastUpdated: Date | null
} = {
  usdToArs: null,
  arsToUsd: null,
  timestamp: null,
  lastUpdated: null,
}

// Tiempo de cache en milisegundos (5 minutos)
const CACHE_DURATION = 5 * 60 * 1000

// Función para obtener la tasa de cambio USD a ARS
async function fetchUSDtoARS(): Promise<number> {
  // Intentar con la API de budjet.org (recomendada - sin límites)
  try {
    const response = await fetch(`${API_URLS.BUDJET}/USD/ARS`, {
      signal: AbortSignal.timeout(5000),
    })
    
    if (response.ok) {
      const data = await response.json()
      // La API devuelve el valor directamente o en formato { rate: value }
      const rate = typeof data === 'number' ? data : data.rate || data.conversion_rate
      if (rate && typeof rate === 'number') {
        return rate
      }
    }
  } catch (error) {
    console.warn('Error con Budjet API:', error)
  }

  // Fallback: exchangerate.host
  try {
    const response = await fetch(`${API_URLS.EXCHANGE_RATE_HOST}?base=USD&symbols=ARS`, {
      signal: AbortSignal.timeout(5000),
    })
    
    if (response.ok) {
      const data = await response.json()
      if (data.rates && data.rates.ARS) {
        return data.rates.ARS
      }
    }
  } catch (error) {
    console.warn('Error con ExchangeRate.Host:', error)
  }

  // Segundo fallback: Frankfurter
  try {
    const response = await fetch(`${API_URLS.FRANKFURTER}?from=USD&to=ARS`, {
      signal: AbortSignal.timeout(5000),
    })
    
    if (response.ok) {
      const data = await response.json()
      if (data.rates && data.rates.ARS) {
        return data.rates.ARS
      }
    }
  } catch (error) {
    console.warn('Error con Frankfurter:', error)
  }

  // Si todo falla, usar tasa de respaldo (aproximada)
  return 1300 // Tasa aproximada USD/ARS (puedes ajustarla)
}

// Función principal para obtener tasas actualizadas
export async function getExchangeRates(): Promise<{
  usdToArs: number
  arsToUsd: number
  lastUpdated: Date
  isCached: boolean
}> {
  const now = Date.now()
  
  // Verificar si el cache es válido
  if (
    cachedRates.usdToArs &&
    cachedRates.arsToUsd &&
    cachedRates.timestamp &&
    now - cachedRates.timestamp < CACHE_DURATION
  ) {
    return {
      usdToArs: cachedRates.usdToArs,
      arsToUsd: cachedRates.arsToUsd,
      lastUpdated: cachedRates.lastUpdated!,
      isCached: true,
    }
  }

  // Obtener nueva tasa
  const usdToArs = await fetchUSDtoARS()
  const arsToUsd = 1 / usdToArs
  
  // Actualizar cache
  cachedRates = {
    usdToArs,
    arsToUsd,
    timestamp: now,
    lastUpdated: new Date(),
  }
  
  return {
    usdToArs,
    arsToUsd,
    lastUpdated: new Date(),
    isCached: false,
  }
}

// Convertir de USD a ARS
export async function convertUSDtoARS(amount: number): Promise<{
  amount: number
  formattedARS: string
  rate: number
  lastUpdated: Date
}> {
  const { usdToArs, lastUpdated } = await getExchangeRates()
  const convertedAmount = amount * usdToArs
  
  return {
    amount: convertedAmount,
    formattedARS: formatARS(convertedAmount),
    rate: usdToArs,
    lastUpdated,
  }
}

// Convertir de ARS a USD
export async function convertARStoUSD(amount: number): Promise<{
  amount: number
  formattedUSD: string
  rate: number
  lastUpdated: Date
}> {
  const { arsToUsd, lastUpdated } = await getExchangeRates()
  const convertedAmount = amount * arsToUsd
  
  return {
    amount: convertedAmount,
    formattedUSD: formatUSD(convertedAmount),
    rate: arsToUsd,
    lastUpdated,
  }
}

// Función para formatear ARS
export function formatARS(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Función para formatear USD
export function formatUSD(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

// Función para limpiar el cache (útil para tests)
export function clearCache(): void {
  cachedRates = {
    usdToArs: null,
    arsToUsd: null,
    timestamp: null,
    lastUpdated: null,
  }
}

// Función para obtener la última tasa (sin hacer nueva petición)
export function getCachedRate(): number | null {
  return cachedRates.usdToArs
}
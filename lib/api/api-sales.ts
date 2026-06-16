// lib/api/api-sales.ts
import { httpClient } from './http-client'

export interface SaleItem {
  productId: string
  quantity: number
  product?: {
    id: string
    name: string
    price: number
  }
}

export interface Sale {
  id: string
  items: SaleItem[]
  subtotal: number
  tax: number
  total: number
  paymentMethod: 'CASH' | 'CARD' | 'QR' | 'TRANSFER'
  status: 'COMPLETED' | 'PENDING' | 'CANCELLED' | 'REFUNDED'
  tableNumber?: number
  waiterName?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface CreateSaleData {
  items: { productId: string; quantity: number }[]
  paymentMethod: 'CASH' | 'CARD' | 'QR' | 'TRANSFER'
  tableNumber?: number
  waiterName?: string
  notes?: string
}

export interface SaleFilters {
  startDate?: string
  endDate?: string
  status?: string
  paymentMethod?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// Obtener todas las ventas
export async function getSalesAPI(filters?: SaleFilters) {
  const params = new URLSearchParams()
  if (filters?.startDate) params.append('startDate', filters.startDate)
  if (filters?.endDate) params.append('endDate', filters.endDate)
  if (filters?.status && filters.status !== 'all') params.append('status', filters.status)
  if (filters?.paymentMethod && filters.paymentMethod !== 'all') params.append('paymentMethod', filters.paymentMethod)
  if (filters?.page) params.append('page', String(filters.page))
  if (filters?.limit) params.append('limit', String(filters.limit))
  if (filters?.sortBy) params.append('sortBy', filters.sortBy)
  if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder)

  const queryString = params.toString()
  const endpoint = `/sales${queryString ? `?${queryString}` : ''}`

  return httpClient.get<{ sales: Sale[]; stats: any; pagination: any }>(endpoint, {
    requiresAuth: true,
    showToast: false
  })
}

// Obtener una venta por ID
export async function getSaleByIdAPI(id: string) {
  return httpClient.get<{ sale: Sale }>(`/sales/${id}`, {
    requiresAuth: true,
    showToast: false
  })
}

// Crear una nueva venta
export async function createSaleAPI(saleData: CreateSaleData) {
  return httpClient.post<{ sale: Sale }>('/sales', saleData, {
    requiresAuth: true,
    showToast: true,
  })
}

// Actualizar estado de una venta
export async function updateSaleAPI(id: string, data: {
  status?: string
  paymentMethod?: string
  notes?: string
}) {
  return httpClient.put<{ sale: Sale }>(`/sales/${id}`, data, {
    requiresAuth: true,
    showToast: true,
  })
}

// Eliminar una venta
export async function deleteSaleAPI(id: string) {
  return httpClient.delete(`/sales/${id}`, {
    requiresAuth: true,
    showToast: true,
  })
}

// Obtener estadísticas
export async function getSalesStatsAPI(period?: 'day' | 'week' | 'month' | 'year') {
  const params = new URLSearchParams()
  if (period) params.append('period', period)

  const endpoint = `/sales/stats${params.toString() ? `?${params.toString()}` : ''}`

  return httpClient.get(endpoint, {
    requiresAuth: true,
    showToast: false
  })
}

/**
 * Exportar ventas a Excel
 * @param filters - Filtros para la exportación
 */
export async function exportSalesToExcel(filters?: SaleFilters) {
  const params = new URLSearchParams()
  params.append('export', 'excel')
  if (filters?.startDate) params.append('startDate', filters.startDate)
  if (filters?.endDate) params.append('endDate', filters.endDate)
  if (filters?.status && filters.status !== 'all') params.append('status', filters.status)
  if (filters?.paymentMethod && filters.paymentMethod !== 'all') params.append('paymentMethod', filters.paymentMethod)

  const query = params.toString() ? `?${params.toString()}` : ''
  const response = await fetch(`/api/v1/sales${query}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Error al exportar ventas')
  }

  const blob = await response.blob()
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `ventas_${new Date().toISOString().split('T')[0]}.xlsx`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(url)
}
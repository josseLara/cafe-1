// services/branches.service.ts
import { httpClient } from '@/lib/api/http-client'
import { toast } from 'sonner'

// ============== TIPOS ==============

export interface Branch {
  id: string
  name: string
  address: string
  phone: string
  hours: string
  lat: number
  lng: number
  features: string[]
  isActive: boolean
  order: number
  createdAt: string
  updatedAt: string
}

export interface CreateBranchInput {
  name: string
  address: string
  phone: string
  hours: string
  lat: number
  lng: number
  features?: string[]
  order?: number
}

export interface UpdateBranchInput {
  name?: string
  address?: string
  phone?: string
  hours?: string
  lat?: number
  lng?: number
  features?: string[]
  order?: number
  isActive?: boolean
}

export interface BranchFilters {
  isActive?: 'true' | 'false' | 'all'
}

export interface BranchStats {
  total: number
  active: number
  inactive: number
}

export interface BranchFilters {
  isActive?: 'true' | 'false' | 'all'
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  search?: string
}

export interface PaginatedBranchesResponse {
  branches: Branch[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
// ============== SERVICIO ==============

export const branchesService = {
  /**
   * Obtener todas las sucursales (público)
   */
  getAll: async (filters?: BranchFilters) => {
    const params = new URLSearchParams()
    if (filters?.isActive) params.append('isActive', filters.isActive)
    if (filters?.page) params.append('page', String(filters.page))
    if (filters?.limit) params.append('limit', String(filters.limit))
    if (filters?.sortBy) params.append('sortBy', filters.sortBy)
    if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder)
    if (filters?.search) params.append('search', filters.search)

    const query = params.toString() ? `?${params.toString()}` : ''
    const response = await httpClient.get<PaginatedBranchesResponse>(`/branches${query}`, {
      requiresAuth: true,
      showToast: false
    })
    return response
  },

  /**
   * Obtener una sucursal por ID (público)
   */
  getById: async (id: string) => {
    if (!id) throw new Error('ID de sucursal requerido')

    const response = await httpClient.get<{ branch: Branch }>(`/branches/${id}`, {
      requiresAuth: false,
      showToast: false
    })
    return response
  },

  /**
   * Crear una nueva sucursal (solo ADMIN)
   */
  create: async (data: CreateBranchInput) => {
    const response = await httpClient.post<{ branch: Branch }>('/branches', data, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Actualizar una sucursal (solo ADMIN)
   */
  update: async (id: string, data: UpdateBranchInput) => {
    const response = await httpClient.put<{ branch: Branch }>(`/branches/${id}`, data, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Eliminar una sucursal (solo ADMIN)
   */
  delete: async (id: string) => {
    const response = await httpClient.delete(`/branches/${id}`, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Obtener solo sucursales activas (público)
   */
  getActive: async () => {
    const response = await httpClient.get<{ branches: Branch[] }>('/branches?isActive=true', {
      requiresAuth: false,
      showToast: false
    })
    return response
  },

  /**
   * Obtener estadísticas de sucursales
   */
  getStats: async () => {
    const { branches } = await branchesService.getAll({ isActive: 'all' })
    const stats: BranchStats = {
      total: branches.length,
      active: branches.filter(b => b.isActive).length,
      inactive: branches.filter(b => !b.isActive).length
    }
    return stats
  },

  /**
   * Activar/Desactivar una sucursal
   */
  toggleActive: async (id: string, isActive: boolean) => {
    const response = await branchesService.update(id, { isActive })
    toast.success(`Sucursal ${isActive ? 'activada' : 'desactivada'} correctamente`)
    return response
  },

  /**
   * Reordenar sucursales (actualizar orden de visualización)
   */
  reorder: async (branches: Array<{ id: string; order: number }>) => {
    const response = await httpClient.put<{ branches: Branch[] }>('/branches', { branches }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Obtener sucursales cercanas por coordenadas
   */
  getNearby: async (lat: number, lng: number, radiusKm: number = 5) => {
    const { branches } = await branchesService.getActive()

    const nearby = branches.filter(branch => {
      const distance = calculateDistance(lat, lng, branch.lat, branch.lng)
      return distance <= radiusKm
    })

    return nearby.sort((a, b) => {
      const distA = calculateDistance(lat, lng, a.lat, a.lng)
      const distB = calculateDistance(lat, lng, b.lat, b.lng)
      return distA - distB
    })
  },

  /**
   * Validar datos de sucursal antes de enviar
   */
  validateBranchData: (data: Partial<CreateBranchInput>) => {
    const errors: string[] = []

    if (data.name !== undefined && !data.name.trim()) {
      errors.push('El nombre es requerido')
    }
    if (data.address !== undefined && !data.address.trim()) {
      errors.push('La dirección es requerida')
    }
    if (data.phone !== undefined && !data.phone.trim()) {
      errors.push('El teléfono es requerido')
    }
    if (data.hours !== undefined && !data.hours.trim()) {
      errors.push('El horario es requerido')
    }
    if (data.lat !== undefined && (data.lat < -90 || data.lat > 90)) {
      errors.push('Latitud inválida')
    }
    if (data.lng !== undefined && (data.lng < -180 || data.lng > 180)) {
      errors.push('Longitud inválida')
    }

    return errors
  }
}

// Función auxiliar para calcular distancia entre coordenadas (Fórmula de Haversine)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Radio de la Tierra en km
  const dLat = deg2rad(lat2 - lat1)
  const dLon = deg2rad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180)
}
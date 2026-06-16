// lib/api/api-menu.ts
import { httpClient } from './http-client'

export interface DailyMenuItem {
  id?: string
  name: string
  description?: string
  price?: number
  type: 'STARTER' | 'MAIN' | 'DESSERT' | 'DRINK' | 'EXTRA'
  order?: number
  isAvailable?: boolean
}

export interface DailyMenu {
  id: string
  name: string
  description?: string | null
  isActive: boolean
  fullMenuPrice: number
  halfMenuPrice: number
  alwaysAvailable: boolean
  selectionMode: 'specific' | 'weekly' | 'dateRange'
  selectedWeekDays: number[]
  selectedDates: string[]
  dateRangeStart?: string | null
  dateRangeEnd?: string | null
  starters: DailyMenuItem[]
  mains: DailyMenuItem[]
  desserts: DailyMenuItem[]
  drinks: DailyMenuItem[]
  extras: DailyMenuItem[]
  createdAt: string
  updatedAt: string
}

export const dailyMenuService = {
  // Obtener menú de hoy (público)
  getToday: async () => {
    return httpClient.get<{ menu: DailyMenu | null }>('/menu/today', {
      requiresAuth: false,
      showToast: false
    })
  },

  // Obtener menú por fecha (público)
  getByDate: async (date: string) => {
    const response = await httpClient.get<{ menu?: DailyMenu; menus?: DailyMenu[] }>(`/menu/date/${date}`, {
      requiresAuth: false,
      showToast: false
    })
    // Normalizar respuesta
    if (response.menus) {
      return { menus: response.menus }
    }
    return { menus: response.menu ? [response.menu] : [] }
  },

  // Obtener menú por ID (admin)
  getById: async (id: string) => {
    return httpClient.get<{ menu: DailyMenu }>(`/menu/${id}`, {
      requiresAuth: true,
      showToast: false
    })
  },

  // Obtener todos los menús (admin)
  getAll: async (params?: {
    isActive?: boolean;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }) => {
    const searchParams = new URLSearchParams()
    if (params?.isActive !== undefined) searchParams.append('isActive', String(params.isActive))
    if (params?.startDate) searchParams.append('startDate', params.startDate)
    if (params?.endDate) searchParams.append('endDate', params.endDate)
    if (params?.page) searchParams.append('page', String(params.page))
    if (params?.limit) searchParams.append('limit', String(params.limit))

    const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
    return httpClient.get(`/menu${query}`, {
      requiresAuth: true,
      showToast: false
    })
  },

  // Crear menú (admin)
  create: async (data: any) => {
    return httpClient.post('/menu', data, {
      requiresAuth: true,
      showToast: true
    })
  },

  // Actualizar menú (admin)
  update: async (id: string, data: any) => {
    return httpClient.put(`/menu/${id}`, data, {
      requiresAuth: true,
      showToast: true
    })
  },

  // Eliminar menú (admin)
  delete: async (id: string) => {
    return httpClient.delete(`/menu/${id}`, {
      requiresAuth: true,
      showToast: true
    })
  },

  // Copiar menú (admin)
  copy: async (menuId: string, toDate: string) => {
    return httpClient.post('/menu/copy', { menuId, toDate }, {
      requiresAuth: true,
      showToast: true
    })
  },

  // Activar/Desactivar menú (admin)
  toggleActive: async (id: string, isActive: boolean) => {
    return httpClient.patch(`/menu/${id}/toggle`, { isActive }, {
      requiresAuth: true,
      showToast: true
    })
  },
}
// services/users.service.ts
import { httpClient } from '@/lib/api/http-client'
import { toast } from 'sonner'

// ============== TIPOS ==============

export interface User {
  id: string
  email: string
  name: string | null
  role: 'USER' | 'ADMIN'
  createdAt: string
  updatedAt: string
}

export interface CreateUserInput {
  name?: string
  email: string
  password: string
  role?: 'USER' | 'ADMIN'
}

export interface UpdateUserInput {
  name?: string
  email?: string
  password?: string
  role?: 'USER' | 'ADMIN'
}

export interface UserFilters {
  search?: string
  role?: 'USER' | 'ADMIN' | 'all'
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface UserStats {
  total: number
  admins: number
  users: number
  active: number
}

export interface PaginatedUsersResponse {
  users: User[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
// ============== SERVICIO ==============

export const usersService = {
  /**
   * Obtener todos los usuarios (solo ADMIN)
   */
  getAll: async (filters?: UserFilters) => {
    const params = new URLSearchParams()
    if (filters?.search) params.append('search', filters.search)
    if (filters?.role && filters.role !== 'all') params.append('role', filters.role)
    if (filters?.page) params.append('page', String(filters.page))
    if (filters?.limit) params.append('limit', String(filters.limit))
    if (filters?.sortBy) params.append('sortBy', filters.sortBy)
    if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder)
    
    const query = params.toString() ? `?${params.toString()}` : ''
    const response = await httpClient.get<PaginatedUsersResponse>(`/users${query}`, {
      requiresAuth: true,
      showToast: false
    })
    return response
  },

  /**
   * Obtener un usuario por ID (solo ADMIN o el mismo usuario)
   */
  getById: async (id: string) => {
    if (!id) throw new Error('ID de usuario requerido')
    
    const response = await httpClient.get<{ user: User }>(`/users/${id}`, {
      requiresAuth: true,
      showToast: false
    })
    return response
  },

  /**
   * Crear un nuevo usuario (solo ADMIN)
   */
  create: async (data: CreateUserInput) => {
    const response = await httpClient.post<{ user: User }>('/users', data, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Actualizar un usuario (solo ADMIN o el mismo usuario)
   */
  update: async (id: string, data: UpdateUserInput) => {
    const response = await httpClient.put<{ user: User }>(`/users/${id}`, data, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Eliminar un usuario (solo ADMIN)
   */
  delete: async (id: string) => {
    const response = await httpClient.delete(`/users/${id}`, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Obtener solo administradores (solo ADMIN)
   */
  getAdmins: async () => {
    const response = await usersService.getAll({ role: 'ADMIN' })
    return response
  },

  /**
   * Obtener solo usuarios normales (solo ADMIN)
   */
  getRegularUsers: async () => {
    const response = await usersService.getAll({ role: 'USER' })
    return response
  },

  /**
   * Buscar usuarios por nombre o email (solo ADMIN)
   */
  search: async (query: string) => {
    const response = await usersService.getAll({ search: query })
    return response
  },

  /**
   * Obtener estadísticas de usuarios (solo ADMIN)
   */
  getStats: async () => {
    const { users } = await usersService.getAll({})
    
    const stats: UserStats = {
      total: users.length,
      admins: users.filter(u => u.role === 'ADMIN').length,
      users: users.filter(u => u.role === 'USER').length,
      active: users.length // Todos los usuarios están activos por ahora
    }
    
    return stats
  },

  /**
   * Cambiar rol de usuario (solo ADMIN)
   */
  changeRole: async (id: string, role: 'USER' | 'ADMIN') => {
    const response = await usersService.update(id, { role })
    toast.success(`Rol actualizado a ${role === 'ADMIN' ? 'Administrador' : 'Usuario'}`)
    return response
  },

  /**
   * Resetear contraseña de usuario (solo ADMIN)
   */
  resetPassword: async (id: string, newPassword: string) => {
    const response = await usersService.update(id, { password: newPassword })
    toast.success('Contraseña restablecida correctamente')
    return response
  },

  /**
   * Validar datos de usuario antes de enviar
   */
  validateUserData: (data: Partial<CreateUserInput>, isUpdate: boolean = false) => {
    const errors: string[] = []
    
    if (!isUpdate) {
      if (!data.email?.trim()) {
        errors.push('El email es requerido')
      }
      if (!data.password?.trim()) {
        errors.push('La contraseña es requerida')
      }
      if (data.password && data.password.length < 6) {
        errors.push('La contraseña debe tener al menos 6 caracteres')
      }
    }
    
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push('Email inválido')
    }
    
    return errors
  },

  /**
   * Formatear nombre de rol para mostrar
   */
  formatRole: (role: 'USER' | 'ADMIN'): string => {
    return role === 'ADMIN' ? 'Administrador' : 'Usuario'
  },

  /**
   * Obtener color del rol para badges
   */
  getRoleBadgeColor: (role: 'USER' | 'ADMIN'): string => {
    return role === 'ADMIN' 
      ? 'bg-purple-500/20 text-purple-400' 
      : 'bg-blue-500/20 text-blue-400'
  }
}
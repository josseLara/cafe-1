import { httpClient } from '@/lib/api/http-client'
import { toast } from 'sonner'

// ============== TIPOS ==============

export interface User {
  id: string
  email: string
  name: string | null
  role: 'USER' | 'ADMIN'
  createdAt?: string
  updatedAt?: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  name?: string
  email: string
  password: string
}

export interface LoginResponse {
  success: boolean
  user: User
  token: string
}

export interface RegisterResponse {
  success: boolean
  user: User
  token: string
}

export interface RefreshTokenResponse {
  success: boolean
  token: string
  user: User
}

// ============== FUNCIONES DE UTILIDAD PARA TOKENS ==============

const TOKEN_KEY = 'auth-token'
const USER_KEY = 'auth-user'

export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(TOKEN_KEY)
}

export const setToken = (token: string): void => {
  if (typeof window === 'undefined') return
  localStorage.setItem(TOKEN_KEY, token)
}

export const removeToken = (): void => {
  if (typeof window === 'undefined') return
  localStorage.removeItem(TOKEN_KEY)
}

export const getUser = (): User | null => {
  if (typeof window === 'undefined') return null
  const userStr = localStorage.getItem(USER_KEY)
  if (!userStr) return null
  try {
    return JSON.parse(userStr)
  } catch {
    return null
  }
}

export const setUser = (user: User): void => {
  if (typeof window === 'undefined') return
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export const removeUser = (): void => {
  if (typeof window === 'undefined') return
  localStorage.removeItem(USER_KEY)
}

export const isAuthenticated = (): boolean => {
  return !!getToken()
}

export const isAdmin = (): boolean => {
  const user = getUser()
  return user?.role === 'ADMIN'
}

// ============== SERVICIO ==============

export const authService = {
  /**
   * Iniciar sesión
   */
  login: async (data: LoginInput) => {
    const response = await httpClient.post<LoginResponse>('/auth/login', data, {
      requiresAuth: false,
      showToast: false
    })
    
    if (response.token) {
      setToken(response.token)
      setUser(response.user)
    }
    
    toast.success(`Bienvenido ${response.user.name || response.user.email}`)
    return response
  },

  /**
   * Cerrar sesión
   */
  logout: async () => {
    try {
      await httpClient.post('/auth/logout', undefined, {
        requiresAuth: false,
        showToast: false
      })
    } catch (error) {
      console.error('Error en logout:', error)
    } finally {
      removeToken()
      removeUser()
      toast.success('Sesión cerrada correctamente')
    }
  },

  /**
   * Registrar un nuevo usuario (público)
   */
  register: async (data: RegisterInput) => {
    const response = await httpClient.post<RegisterResponse>('/auth/register', data, {
      requiresAuth: false,
      showToast: true
    })
    
    if (response.token) {
      setToken(response.token)
      setUser(response.user)
    }
    
    return response
  },

  /**
   * Obtener el usuario actual (desde el token)
   */
  getCurrentUser: async () => {
    // Primero intentar desde localStorage
    const storedUser = getUser()
    if (storedUser) return storedUser
    
    // Si no está en localStorage, pedir al backend
    try {
      const response = await httpClient.get<{ user: User }>('/auth/me', {
        requiresAuth: true,
        showToast: false
      })
      if (response.user) {
        setUser(response.user)
        return response.user
      }
    } catch (error) {
      console.error('Error al obtener usuario actual:', error)
    }
    
    return null
  },

  /**
   * Renovar el token de acceso
   */
  refreshToken: async () => {
    const response = await httpClient.post<RefreshTokenResponse>('/auth/refresh', undefined, {
      requiresAuth: false,
      showToast: false
    })
    
    if (response.token) {
      setToken(response.token)
      if (response.user) {
        setUser(response.user)
      }
    }
    
    return response
  },

  /**
   * Validar si el usuario está autenticado
   */
  checkAuth: (): boolean => {
    return isAuthenticated()
  },

  /**
   * Validar si el usuario es administrador
   */
  checkAdmin: (): boolean => {
    return isAdmin()
  },

  /**
   * Validar credenciales (solo frontend)
   */
  validateCredentials: (data: LoginInput): string[] => {
    const errors: string[] = []
    
    if (!data.email?.trim()) {
      errors.push('El email es requerido')
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push('Email inválido')
    }
    
    if (!data.password) {
      errors.push('La contraseña es requerida')
    } else if (data.password.length < 6) {
      errors.push('La contraseña debe tener al menos 6 caracteres')
    }
    
    return errors
  },

  /**
   * Redirigir al login si no está autenticado
   */
  requireAuth: (redirectTo: string = '/login'): boolean => {
    if (!isAuthenticated()) {
      if (typeof window !== 'undefined') {
        window.location.href = redirectTo
      }
      return false
    }
    return true
  },

  /**
   * Redirigir si no es administrador
   */
  requireAdmin: (redirectTo: string = '/dashboard'): boolean => {
    if (!isAdmin()) {
      if (typeof window !== 'undefined') {
        window.location.href = redirectTo
      }
      return false
    }
    return true
  }
}
import { toast } from 'sonner'
import { API_CONFIG, getFullEndpoint } from './config'

export interface ApiResponse<T = any> {
  data?: T
  error?: string
  message?: string
}

export interface HttpOptions extends Omit<RequestInit, 'headers'> {
  requiresAuth?: boolean
  showToast?: boolean
  retryCount?: number
  headers?: Record<string, string>
  silent?: boolean // No mostrar toasts de error
}

// Tipos para las respuestas de la API
export interface ApiError {
  error: string
  message?: string
  issues?: any[]
}

// Manejo de cookies
const getToken = (): string | null => {
  if (typeof document === 'undefined') return null

  const match = document.cookie.match(/(^|;\s*)auth-token=([^;]*)/)
  const cookieToken = match ? match[2] : null

  if (cookieToken) return decodeURIComponent(cookieToken)

  return localStorage.getItem('auth-token')
}

const setToken = (token: string): void => {
  if (typeof document === 'undefined') return

  document.cookie = `auth-token=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Lax; ${process.env.NODE_ENV === 'production' ? 'Secure;' : ''}`
  localStorage.setItem('auth-token', token)
}

const clearToken = (): void => {
  if (typeof document === 'undefined') return

  document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT; SameSite=Lax'
  localStorage.removeItem('auth-token')
}

const redirectToLogin = () => {
  if (typeof window !== 'undefined') {
    // Guardar la URL actual para redirigir después del login
    sessionStorage.setItem('redirectAfterLogin', window.location.pathname)
    window.location.href = '/login'
  }
}

class HttpClient {
  private isRefreshing = false
  private refreshSubscribers: ((token: string) => void)[] = []

  private onRefreshed(token: string) {
    this.refreshSubscribers.forEach(cb => cb(token))
    this.refreshSubscribers = []
  }

  private async renewToken(): Promise<boolean> {
    if (this.isRefreshing) {
      // Esperar a que termine la renovación actual
      return new Promise((resolve) => {
        this.refreshSubscribers.push(() => resolve(true))
      })
    }

    this.isRefreshing = true

    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.API_PREFIX}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.token) {
          setToken(data.token)
          this.onRefreshed(data.token)
          return true
        }
      }
      
      // Si falló, limpiar todo
      clearToken()
      this.onRefreshed('')
      return false
    } catch (error) {
      console.error('Error en renovación:', error)
      clearToken()
      this.onRefreshed('')
      return false
    } finally {
      this.isRefreshing = false
    }
  }

  private async request<T = any>(
    endpoint: string,
    options: HttpOptions = {}
  ): Promise<T> {
    const {
      requiresAuth = true,
      showToast = API_CONFIG.SHOW_TOAST,
      retryCount = API_CONFIG.RETRY_COUNT,
      silent = false,
      ...fetchOptions
    } = options

    const fullEndpoint = getFullEndpoint(endpoint)
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(fetchOptions.headers || {}),
    }

    // Agregar token si requiere autenticación
    if (requiresAuth) {
      const token = getToken()
      if (!token) {
        if (!silent) {
          console.warn(`⚠️ Intento de petición a [${fullEndpoint}] sin token.`)
          redirectToLogin()
        }
        throw new Error('No autenticado')
      }
      headers['Authorization'] = `Bearer ${token}`
    }

    const makeRequest = async (): Promise<Response> => {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT)

      try {
        const response = await fetch(`${API_CONFIG.BASE_URL}${fullEndpoint}`, {
          ...fetchOptions,
          headers,
          credentials: 'include',
          signal: controller.signal,
        })
        clearTimeout(timeoutId)
        return response
      } catch (error) {
        clearTimeout(timeoutId)
        throw error
      }
    }

    let response = await makeRequest()

    // Manejar 401 - No autorizado
    if (response.status === 401 && requiresAuth && !endpoint.includes('/auth/refresh')) {
      if (retryCount > 0) {
        console.log(`🔄 Token expirado para [${fullEndpoint}]. Renovando...`)
        
        const renewed = await this.renewToken()

        if (renewed) {
          const newToken = getToken()
          if (newToken) {
            headers['Authorization'] = `Bearer ${newToken}`
            // Reintentar con el nuevo token
            response = await makeRequest()
          }
        } else {
          if (!silent) {
            toast.error('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.')
          }
          redirectToLogin()
          throw new Error('Sesión expirada')
        }
      } else {
        redirectToLogin()
        throw new Error('Sesión expirada')
      }
    }

    // Manejar errores de respuesta
    if (!response.ok) {
      let errorMessage = `Error ${response.status}: ${response.statusText}`
      let errorData: ApiError | any = null

      try {
        errorData = await response.json()
        errorMessage = errorData.error || errorData.message || errorMessage
      } catch (e) {
        // No es JSON, usar mensaje por defecto
      }

      // Mensajes específicos por código de estado
      if (response.status === 403) {
        errorMessage = 'No tienes permisos para realizar esta acción'
      } else if (response.status === 404) {
        errorMessage = 'El recurso solicitado no fue encontrado'
      } else if (response.status === 400 && errorData?.issues) {
        // Error de validación Zod
        const validationErrors = errorData.issues.map((issue: any) => issue.message).join(', ')
        errorMessage = validationErrors || errorMessage
      }

      // Mostrar toast solo si no está silenciado
      if (showToast && !silent && !endpoint.includes('/auth/')) {
        toast.error(errorMessage)
      }

      const error = new Error(errorMessage)
      ;(error as any).status = response.status
      ;(error as any).data = errorData
      throw error
    }

    // Respuesta 204 No Content
    if (response.status === 204) {
      return {} as T
    }

    return response.json()
  }

  // Métodos públicos con tipado mejorado
  async get<T = any>(endpoint: string, options?: HttpOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' })
  }

  async post<T = any>(endpoint: string, data?: any, options?: HttpOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async put<T = any>(endpoint: string, data?: any, options?: HttpOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async patch<T = any>(endpoint: string, data?: any, options?: HttpOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async delete<T = any>(endpoint: string, options?: HttpOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' })
  }
}

// Exportar instancia única
export const httpClient = new HttpClient()

// Exportar utilidades
export { getToken, setToken, clearToken, redirectToLogin }
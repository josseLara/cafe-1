// services/orders.service.ts
import { httpClient } from '@/lib/api/http-client'
import { toast } from 'sonner'

// ============== TIPOS ==============

export interface OrderItem {
  productId: string
  quantity: number
  notes?: string
  product?: {
    id: string
    name: string
    price: number
    image: string
    description?: string
  }
  subtotal?: number
  price?: number
}

export interface Order {
  id: string
  orderNumber: number
  customerName: string
  customerPhone: string
  pickupTime: string
  branchId?: string
  branch?: {
    id: string
    name: string
    address: string
  }
  items: OrderItem[]
  subtotal: number
  tax: number
  total: number
  status: 'PENDING' | 'PENDING_PAYMENT' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED'
  qrCode?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface CreateOrderInput {
  customerName: string
  customerPhone: string
  pickupTime?: string
  branchId: string
  items: { productId: string; quantity: number; notes?: string }[]
  notes?: string
}

export interface UpdateOrderInput {
  status?: Order['status']
}

export interface OrderFilters {
  status?: Order['status'] | 'all'
  orderNumber?: string
}

export interface OrderStats {
  total: number
  pending: number
  confirmed: number
  preparing: number
  ready: number
  completed: number
  cancelled: number
  totalRevenue: number
}

export interface OrderFilters {
  status?: Order['status'] | 'all'
  orderNumber?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  search?: string
}

export interface PaginatedOrdersResponse {
  orders: Order[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// ============== SERVICIO ==============

export const ordersService = {
  /**
   * Obtener todos los pedidos (solo ADMIN)
   */
  getAll: async (filters?: OrderFilters) => {
    const params = new URLSearchParams()
    if (filters?.status && filters.status !== 'all') params.append('status', filters.status)
    if (filters?.orderNumber) params.append('orderNumber', filters.orderNumber)
    if (filters?.page) params.append('page', String(filters.page))
    if (filters?.limit) params.append('limit', String(filters.limit))
    if (filters?.sortBy) params.append('sortBy', filters.sortBy)
    if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder)
    if (filters?.search) params.append('search', filters.search)

    const query = params.toString() ? `?${params.toString()}` : ''
    const response = await httpClient.get<PaginatedOrdersResponse>(`/orders${query}`, {
      requiresAuth: true,
      showToast: false
    })
    return response
  },

  /**
   * Obtener un pedido por ID (público - para tracking)
   */
  getById: async (id: string) => {
    if (!id) throw new Error('ID de pedido requerido')

    const response = await httpClient.get<{ order: Order }>(`/orders/${id}`, {
      requiresAuth: false,
      showToast: false
    })
    return response
  },

  /**
   * Obtener un pedido por número de orden (público)
   */
  getByOrderNumber: async (orderNumber: number) => {
    if (!orderNumber) throw new Error('Número de pedido requerido')

    const response = await httpClient.get<{ order: Order }>(`/orders?orderNumber=${orderNumber}`, {
      requiresAuth: false,
      showToast: false
    })
    return response
  },

  /**
   * Crear un nuevo pedido (público)
   */
  create: async (data: CreateOrderInput) => {
    const response = await httpClient.post<{ order: Order }>('/orders', data, {
      requiresAuth: false,
      showToast: true
    })
    return response
  },

  /**
   * Actualizar estado del pedido (solo ADMIN)
   */
  updateStatus: async (id: string, status: Order['status']) => {
    const response = await httpClient.put<{ order: Order }>(`/orders/${id}`, { status }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Actualizar pedido (solo ADMIN)
   */
  update: async (id: string, data: UpdateOrderInput) => {
    const response = await httpClient.put<{ order: Order }>(`/orders/${id}`, data, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Eliminar pedido (solo ADMIN)
   */
  delete: async (id: string) => {
    const response = await httpClient.delete(`/orders/${id}`, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Obtener pedidos por estado (solo ADMIN)
   */
  getByStatus: async (status: Order['status']) => {
    const response = await ordersService.getAll({ status })
    return response
  },

  /**
   * Obtener pedidos pendientes (solo ADMIN)
   */
  getPending: async () => {
    const response = await ordersService.getAll({ status: 'PENDING' })
    return response
  },

  /**
   * Obtener pedidos en preparación (solo ADMIN)
   */
  getPreparing: async () => {
    const response = await ordersService.getAll({ status: 'PREPARING' })
    return response
  },

  /**
   * Obtener pedidos listos para retirar (solo ADMIN)
   */
  getReady: async () => {
    const response = await ordersService.getAll({ status: 'READY' })
    return response
  },

  /**
   * Obtener pedidos completados (solo ADMIN)
   */
  getCompleted: async () => {
    const response = await ordersService.getAll({ status: 'COMPLETED' })
    return response
  },

  /**
   * Obtener estadísticas de pedidos
   */
  getStats: async () => {
    const { orders } = await ordersService.getAll({ status: 'all' })

    const stats: OrderStats = {
      total: orders.length,
      pending: orders.filter(o => o.status === 'PENDING').length,
      confirmed: orders.filter(o => o.status === 'CONFIRMED').length,
      preparing: orders.filter(o => o.status === 'PREPARING').length,
      ready: orders.filter(o => o.status === 'READY').length,
      completed: orders.filter(o => o.status === 'COMPLETED').length,
      cancelled: orders.filter(o => o.status === 'CANCELLED').length,
      totalRevenue: orders
        .filter(o => o.status === 'COMPLETED')
        .reduce((sum, o) => sum + o.total, 0)
    }

    return stats
  },

  /**
   * Cancelar un pedido (solo ADMIN)
   */
  cancel: async (id: string) => {
    const response = await ordersService.updateStatus(id, 'CANCELLED')
    toast.success('Pedido cancelado correctamente')
    return response
  },

  /**
   * Confirmar un pedido (solo ADMIN)
   */
  confirm: async (id: string) => {
    const response = await ordersService.updateStatus(id, 'CONFIRMED')
    toast.success('Pedido confirmado correctamente')
    return response
  },

  /**
   * Marcar pedido como en preparación (solo ADMIN)
   */
  startPreparing: async (id: string) => {
    const response = await ordersService.updateStatus(id, 'PREPARING')
    toast.success('Pedido en preparación')
    return response
  },

  /**
   * Marcar pedido como listo (solo ADMIN)
   */
  markAsReady: async (id: string) => {
    const response = await ordersService.updateStatus(id, 'READY')
    toast.success('Pedido listo para retirar')
    return response
  },

  /**
   * Marcar pedido como completado (solo ADMIN)
   */
  complete: async (id: string) => {
    const response = await ordersService.updateStatus(id, 'COMPLETED')
    toast.success('Pedido completado')
    return response
  },

  /**
   * Generar QR para pedido (solo ADMIN)
   */
  generateQR: async (id: string) => {
    const { order } = await ordersService.getById(id)
    return order.qrCode
  },

  /**
   * Formatear número de pedido con ceros a la izquierda
   */
  formatOrderNumber: (orderNumber: number): string => {
    return orderNumber.toString().padStart(3, '0')
  },

  /**
   * Validar datos de pedido antes de enviar
   */
  validateOrderData: (data: Partial<CreateOrderInput>) => {
    const errors: string[] = []

    if (data.customerName !== undefined && !data.customerName.trim()) {
      errors.push('El nombre del cliente es requerido')
    }
    if (data.customerPhone !== undefined && !data.customerPhone.trim()) {
      errors.push('El teléfono del cliente es requerido')
    }
    if (data.branchId !== undefined && !data.branchId.trim()) {
      errors.push('La sucursal es requerida')
    }
    if (data.items !== undefined && data.items.length === 0) {
      errors.push('El pedido debe tener al menos un producto')
    }

    return errors
  },

  /**
   * Calcular resumen de un pedido
   */
  calculateSummary: (order: Order) => {
    return {
      subtotal: order.subtotal,
      tax: order.tax,
      total: order.total,
      itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      uniqueItems: order.items.length
    }
  }
}
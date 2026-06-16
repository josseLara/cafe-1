import { httpClient } from '@/lib/api/http-client'

// ============== TIPOS ==============

export interface TableOrder {
  id: string
  productId: string
  product?: {
    id: string
    name: string
    price: number
    description?: string
    image?: string
  }
  quantity: number
  price: number
  subtotal: number
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface Table {
  id: string
  number: number
  name: string
  status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED'
  area: 'main' | 'bar' | 'terrace' | 'vip'
  customerName?: string | null
  waiterName?: string | null
  startTime?: string | null
  orders: TableOrder[]
  totalAmount: number
  createdAt: string
  updatedAt: string
}

export interface CreateTableInput {
  number: number
  name: string
  area?: 'main' | 'bar' | 'terrace' | 'vip'
}

export interface UpdateTableInput {
  number?: number
  name?: string
  status?: Table['status']
  customerName?: string | null
  waiterName?: string | null
}

export interface AddOrderInput {
  productId: string
  quantity: number
  notes?: string
}

export interface TableStats {
  total: number
  available: number
  occupied: number
  reserved: number
  totalRevenue: number
}

// ============== SERVICIO ==============

export const tablesService = {
  /**
   * Obtener todas las mesas
   */
  getAll: async () => {
    const response = await httpClient.get<{ tables: Table[] }>('/tables', {
      requiresAuth: true,
      showToast: false
    })
    return response
  },

  /**
   * Obtener una mesa por ID
   */
  getById: async (id: string) => {
    if (!id) throw new Error('ID de mesa requerido')
    
    const response = await httpClient.get<{ table: Table }>(`/tables/${id}`, {
      requiresAuth: true,
      showToast: false
    })
    return response
  },

  /**
   * Crear una nueva mesa (solo ADMIN)
   */
  create: async (data: CreateTableInput) => {
    const response = await httpClient.post<{ table: Table }>('/tables', data, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Actualizar una mesa
   */
  update: async (id: string, data: UpdateTableInput) => {
    const response = await httpClient.put<{ table: Table }>(`/tables/${id}`, data, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Ocupar una mesa
   */
  occupy: async (id: string, customerName?: string, waiterName?: string) => {
    const response = await httpClient.put<{ table: Table }>(`/tables/${id}`, {
      status: 'OCCUPIED',
      customerName: customerName || null,
      waiterName: waiterName || null,
      startTime: new Date().toISOString()
    }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Liberar una mesa (dejarla disponible)
   */
  free: async (id: string) => {
    const response = await httpClient.put<{ table: Table }>(`/tables/${id}`, {
      status: 'AVAILABLE',
      customerName: null,
      waiterName: null,
      startTime: null,
      totalAmount: 0
    }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Reservar una mesa
   */
  reserve: async (id: string, customerName: string) => {
    const response = await httpClient.put<{ table: Table }>(`/tables/${id}`, {
      status: 'RESERVED',
      customerName
    }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Agregar pedido a una mesa
   */
  addOrder: async (tableId: string, orders: AddOrderInput[]) => {
    if (!orders.length) throw new Error('Debe agregar al menos un pedido')
    
    const response = await httpClient.put<{ table: Table }>(`/tables/${tableId}`, {
      action: 'addOrder',
      orders
    }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Eliminar pedido de una mesa
   */
  removeOrder: async (tableId: string, orderId: string) => {
    const response = await httpClient.put<{ table: Table }>(`/tables/${tableId}`, {
      action: 'removeOrder',
      orderId
    }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Cerrar mesa (crear venta)
   */
  close: async (tableId: string) => {
    const response = await httpClient.put<{ table: Table }>(`/tables/${tableId}`, {
      action: 'close'
    }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Actualizar estado de la mesa
   */
  updateStatus: async (id: string, status: Table['status']) => {
    const response = await httpClient.put<{ table: Table }>(`/tables/${id}`, { status }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Cambiar nombre del cliente
   */
  setCustomer: async (id: string, customerName: string) => {
    const response = await httpClient.put<{ table: Table }>(`/tables/${id}`, { customerName }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Cambiar nombre del mozo/waiter
   */
  setWaiter: async (id: string, waiterName: string) => {
    const response = await httpClient.put<{ table: Table }>(`/tables/${id}`, { waiterName }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Eliminar mesa (solo ADMIN)
   */
  delete: async (id: string) => {
    const response = await httpClient.delete(`/tables/${id}`, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Inicializar mesas por defecto (solo ADMIN, usar una vez)
   */
  initialize: async () => {
    const response = await httpClient.post<{ message: string; tables: Table[]; count: number }>('/tables?init=true', {}, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Reordenar mesas (actualizar números)
   */
  reorder: async (tables: Array<{ id: string; number: number }>) => {
    const response = await httpClient.put<{ tables: Table[] }>('/tables', { tables }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Obtener estadísticas de mesas
   */
  getStats: async (tables: Table[]) => {
    const stats: TableStats = {
      total: tables.length,
      available: tables.filter(t => t.status === 'AVAILABLE').length,
      occupied: tables.filter(t => t.status === 'OCCUPIED').length,
      reserved: tables.filter(t => t.status === 'RESERVED').length,
      totalRevenue: tables.reduce((sum, t) => sum + t.totalAmount, 0)
    }
    return stats
  },

  /**
   * Agrupar mesas por área
   */
  groupByArea: async (tables: Table[]) => {
    return tables.reduce((acc, table) => {
      if (!acc[table.area]) acc[table.area] = []
      acc[table.area].push(table)
      return acc
    }, {} as Record<string, Table[]>)
  },

  /**
   * Obtener mesas ocupadas con pedidos activos
   */
  getActiveTables: async () => {
    const { tables } = await tablesService.getAll()
    return tables.filter(t => t.status === 'OCCUPIED' && t.orders.length > 0)
  },

  /**
   * Calcular total de una mesa
   */
  calculateTableTotal: (table: Table) => {
    return table.orders.reduce((sum, order) => sum + order.subtotal, 0)
  }
}
import { httpClient } from '@/lib/api/http-client'
import { toast } from 'sonner'

// ============== TIPOS ==============

export interface Product {
  id: string
  name: string
  description: string
  price: number
  category: 'coffee' | 'alfajores' | 'desserts' | 'pastries'
  stock: number
  trackStock: boolean
  published: boolean
  featured: boolean
  image: string
  createdAt: string
  updatedAt: string
}

export interface CreateProductInput {
  name: string
  description: string
  price: number
  category: string
  stock?: number
  trackStock?: boolean
  published?: boolean
  featured?: boolean
  image?: string
}

export interface UpdateProductInput {
  name?: string
  description?: string
  price?: number
  category?: string
  stock?: number
  trackStock?: boolean
  published?: boolean
  featured?: boolean
  image?: string
}

export interface ProductFilters {
  category?: string
  published?: boolean
  search?: string
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface ProductStats {
  total: number
  published: number
  draft: number
  featured: number
  lowStock: number
  outOfStock: number
  totalValue: number
}

export interface CategoryStats {
  category: string
  count: number
  totalValue: number
}

// ============== SERVICIO ==============

export const productsService = {
  /**
   * Obtener todos los productos (público)
   */
  getAll: async (filters?: ProductFilters) => {
    const params = new URLSearchParams()
    if (filters?.category && filters.category !== 'all') params.append('category', filters.category)
    if (filters?.published !== undefined) params.append('published', String(filters.published))
    if (filters?.search) params.append('search', filters.search)
    if (filters?.page) params.append('page', String(filters.page))
    if (filters?.limit) params.append('limit', String(filters.limit))
    if (filters?.sortBy) params.append('sortBy', filters.sortBy)
    if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder)

    const query = params.toString() ? `?${params.toString()}` : ''
    const response = await httpClient.get<{ products: Product[] }>(`/products${query}`, {
      requiresAuth: false,
      showToast: false
    })
    return response
  },

  /**
 * Exportar productos a Excel
 */
  exportToExcel: async (filters?: ProductFilters) => {
    const params = new URLSearchParams();
    params.append('export', 'excel');
    if (filters?.category && filters.category !== 'all') params.append('category', filters.category);
    if (filters?.published !== undefined) params.append('published', String(filters.published));
    if (filters?.search) params.append('search', filters.search);

    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await fetch(`/api/v1/products${query}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Error al exportar productos');
    }

    // Descargar el archivo
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `productos_${new Date().toISOString().split('T')[0]}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  },

  /**
   * Obtener solo productos publicados (público)
   */
  getPublished: async () => {
    const response = await productsService.getAll({ published: true })
    return response
  },

  /**
   * Obtener productos destacados (público)
   */
  getFeatured: async () => {
    const { products } = await productsService.getAll({ published: true })
    return { products: products.filter(p => p.featured) }
  },

  /**
   * Obtener un producto por ID (público)
   */
  getById: async (id: string) => {
    if (!id) throw new Error('ID de producto requerido')

    const response = await httpClient.get<{ product: Product }>(`/products/${id}`, {
      requiresAuth: false,
      showToast: false
    })
    return response
  },

  /**
   * Crear un nuevo producto (solo ADMIN)
   */
  create: async (data: CreateProductInput) => {
    const response = await httpClient.post<{ product: Product }>('/products', data, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Actualizar un producto (solo ADMIN)
   */
  update: async (id: string, data: UpdateProductInput) => {
    const response = await httpClient.put<{ product: Product }>(`/products/${id}`, data, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Eliminar un producto (solo ADMIN)
   */
  delete: async (id: string) => {
    const response = await httpClient.delete(`/products/${id}`, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Publicar/Despublicar un producto (solo ADMIN)
   */
  togglePublish: async (id: string, published: boolean) => {
    const response = await httpClient.patch<{ product: Product }>(`/products/${id}`, { published }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Destacar/No destacar un producto (solo ADMIN)
   */
  toggleFeatured: async (id: string, featured: boolean) => {
    const response = await httpClient.patch<{ product: Product }>(`/products/${id}`, { featured }, {
      requiresAuth: true,
      showToast: true
    })
    return response
  },

  /**
   * Actualizar stock de un producto (solo ADMIN)
   */
  updateStock: async (id: string, stock: number) => {
    const response = await productsService.update(id, { stock })
    toast.success('Stock actualizado correctamente')
    return response
  },

  /**
   * Obtener productos por categoría (público)
   */
  getByCategory: async (category: string) => {
    const response = await productsService.getAll({ category, published: true })
    return response
  },

  /**
   * Obtener productos con bajo stock (solo ADMIN)
   */
  getLowStock: async (threshold: number = 5) => {
    const { products } = await productsService.getAll({})
    const lowStockProducts = products.filter(p => p.trackStock && p.stock <= threshold && p.stock > 0)
    return { products: lowStockProducts }
  },

  /**
   * Obtener productos sin stock (solo ADMIN)
   */
  getOutOfStock: async () => {
    const { products } = await productsService.getAll({})
    const outOfStockProducts = products.filter(p => p.trackStock && p.stock === 0)
    return { products: outOfStockProducts }
  },

  /**
   * Obtener estadísticas de productos (solo ADMIN)
   */
  getStats: async () => {
    const { products } = await productsService.getAll({})

    const stats: ProductStats = {
      total: products.length,
      published: products.filter(p => p.published).length,
      draft: products.filter(p => !p.published).length,
      featured: products.filter(p => p.featured).length,
      lowStock: products.filter(p => p.trackStock && p.stock <= 5 && p.stock > 0).length,
      outOfStock: products.filter(p => p.trackStock && p.stock === 0).length,
      totalValue: products.reduce((sum, p) => sum + (p.price * p.stock), 0)
    }

    return stats
  },

  /**
   * Obtener estadísticas por categoría (solo ADMIN)
   */
  getCategoryStats: async () => {
    const { products } = await productsService.getAll({})
    const categories = ['coffee', 'alfajores', 'desserts', 'pastries']

    const stats: CategoryStats[] = categories.map(category => ({
      category,
      count: products.filter(p => p.category === category).length,
      totalValue: products
        .filter(p => p.category === category)
        .reduce((sum, p) => sum + p.price, 0)
    }))

    return stats
  },

  /**
   * Agrupar productos por categoría
   */
  groupByCategory: async (productsList?: Product[]) => {
    const { products: allProducts } = productsList
      ? { products: productsList }
      : await productsService.getAll({ published: true })

    return allProducts.reduce((acc, product) => {
      if (!acc[product.category]) acc[product.category] = []
      acc[product.category].push(product)
      return acc
    }, {} as Record<string, Product[]>)
  },

  /**
   * Formatear precio
   */
  formatPrice: (price: number): string => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(price)
  },

  /**
   * Validar datos de producto antes de enviar
   */
  validateProductData: (data: Partial<CreateProductInput>) => {
    const errors: string[] = []

    if (data.name !== undefined && !data.name.trim()) {
      errors.push('El nombre es requerido')
    }
    if (data.description !== undefined && !data.description.trim()) {
      errors.push('La descripción es requerida')
    }
    if (data.price !== undefined && data.price <= 0) {
      errors.push('El precio debe ser mayor a 0')
    }
    if (data.category !== undefined && !data.category.trim()) {
      errors.push('La categoría es requerida')
    }
    if (data.stock !== undefined && data.stock < 0) {
      errors.push('El stock no puede ser negativo')
    }

    return errors
  },

  /**
   * Calcular descuento de un producto
   */
  calculateDiscount: (price: number, discountPercent: number): number => {
    return price - (price * discountPercent / 100)
  },

  /**
   * Verificar si un producto tiene stock disponible
   */
  hasStock: (product: Product, quantity: number = 1): boolean => {
    if (!product.trackStock) return true
    return product.stock >= quantity
  }
}

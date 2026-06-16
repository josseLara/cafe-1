// Store de Items - Maneja los productos listados
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User } from './type/types'


interface AuthState {
  user: User | null
  token: string | null // Indispensable para las peticiones GQL
  isAuthenticated: boolean
  setAuth: (user: User, token: string) => void // Unificamos login/register
  logout: () => void
}
// Store de Autenticación - Maneja el JWT
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => {
        // Guardamos en el store y el token queda en el storage persistido
        set({ user, token, isAuthenticated: true });
      },
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        localStorage.removeItem('auth-storage'); // Limpieza extra
      },
    }),
    {
      name: 'auth-storage', // Persistido en LocalStorage
    }
  )
)


export type ProductCategory = 'coffee' | 'alfajores' | 'desserts'

export interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  category: ProductCategory
  sizes?: { name: string; price: number }[]
}

export interface CartItem {
  product: Product
  quantity: number
  size?: string
  sizePrice?: number
}

export interface CustomerInfo {
  name: string
  email: string
  phone: string
  address: string
  needsInvoice: boolean
  invoiceDetails?: {
    businessName: string
    cuit: string
    fiscalAddress: string
  }
}

interface CartStore {
  items: CartItem[]
  customerInfo: CustomerInfo | null
  addItem: (product: Product, quantity?: number, size?: string, sizePrice?: number) => void
  removeItem: (productId: string, size?: string) => void
  updateQuantity: (productId: string, quantity: number, size?: string) => void
  clearCart: () => void
  setCustomerInfo: (info: CustomerInfo) => void
  getTotalItems: () => number
  getTotalPrice: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      customerInfo: null,
      
      addItem: (product, quantity = 1, size, sizePrice) => {
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.product.id === product.id && item.size === size
          )
          
          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.product.id === product.id && item.size === size
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            }
          }
          
          return {
            items: [...state.items, { product, quantity, size, sizePrice }],
          }
        })
      },
      
      removeItem: (productId, size) => {
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.product.id === productId && item.size === size)
          ),
        }))
      },
      
      updateQuantity: (productId, quantity, size) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId && item.size === size
              ? { ...item, quantity }
              : item
          ),
        }))
      },
      
      clearCart: () => set({ items: [] }),
      
      setCustomerInfo: (info) => set({ customerInfo: info }),
      
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0)
      },
      
      getTotalPrice: () => {
        return get().items.reduce((total, item) => {
          const price = item.sizePrice ?? item.product.price
          return total + price * item.quantity
        }, 0)
      },
    }),
    {
      name: 'cafe-argentina-cart',
    }
  )
)

// Table management store
export interface TableOrder {
  id: string
  productName: string
  quantity: number
  price: number
}

export interface Table {
  id: number
  name: string
  status: 'available' | 'occupied' | 'reserved'
  area: 'main' | 'bar'
  orders: TableOrder[]
  totalAmount: number
  customerName?: string
  startTime?: string
}

interface TableStore {
  tables: Table[]
  updateTableStatus: (tableId: number, status: Table['status']) => void
  addOrderToTable: (tableId: number, order: TableOrder) => void
  removeOrderFromTable: (tableId: number, orderId: string) => void
  clearTable: (tableId: number) => void
  setCustomerName: (tableId: number, name: string) => void
}

const initialTables: Table[] = [
  { id: 1, name: 'Mesa 1', status: 'occupied', area: 'main', orders: [
    { id: '1', productName: 'Café con Leche', quantity: 2, price: 850 },
    { id: '2', productName: 'Medialunas', quantity: 4, price: 1200 }
  ], totalAmount: 2050, customerName: 'Carlos M.', startTime: '14:30' },
  { id: 2, name: 'Mesa 2', status: 'available', area: 'main', orders: [], totalAmount: 0 },
  { id: 3, name: 'Mesa 3', status: 'occupied', area: 'main', orders: [
    { id: '3', productName: 'Cortado', quantity: 1, price: 650 },
    { id: '4', productName: 'Alfajor Havanna', quantity: 2, price: 1800 }
  ], totalAmount: 2450, customerName: 'María L.', startTime: '15:00' },
  { id: 4, name: 'Mesa 4', status: 'reserved', area: 'main', orders: [], totalAmount: 0, customerName: 'Reserva 18:00' },
  { id: 5, name: 'Mesa 5', status: 'available', area: 'main', orders: [], totalAmount: 0 },
  { id: 6, name: 'Mesa 6', status: 'occupied', area: 'main', orders: [
    { id: '5', productName: 'Espresso Doble', quantity: 3, price: 2100 },
    { id: '6', productName: 'Torta de Chocolate', quantity: 1, price: 2500 },
    { id: '7', productName: 'Alfajores Surtidos x6', quantity: 1, price: 3600 }
  ], totalAmount: 8200, customerName: 'Grupo Empresarial', startTime: '13:45' },
  { id: 7, name: 'Mesa 7', status: 'available', area: 'main', orders: [], totalAmount: 0, customerName: undefined, startTime: undefined },
  { id: 8, name: 'Mesa 8', status: 'occupied', area: 'main', orders: [
    { id: '8', productName: 'Cappuccino', quantity: 2, price: 1700 }
  ], totalAmount: 1700, customerName: 'Ana P.', startTime: '15:30' },
  { id: 9, name: 'Mesa 9', status: 'reserved', area: 'main', orders: [], totalAmount: 0, customerName: 'Reserva 19:30' },
  { id: 10, name: 'Mesa 10', status: 'available', area: 'main', orders: [], totalAmount: 0 },
  { id: 11, name: 'Barra 1', status: 'occupied', area: 'bar', orders: [
    { id: '9', productName: 'Espresso', quantity: 1, price: 550 }
  ], totalAmount: 550, customerName: 'Cliente', startTime: '15:45' },
  { id: 12, name: 'Barra 2', status: 'available', area: 'bar', orders: [], totalAmount: 0 },
]

export const useTableStore = create<TableStore>((set) => ({
  tables: initialTables,
  
  updateTableStatus: (tableId, status) => {
    set((state) => ({
      tables: state.tables.map((table) =>
        table.id === tableId
          ? { ...table, status, startTime: status === 'occupied' ? new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : table.startTime }
          : table
      ),
    }))
  },
  
  addOrderToTable: (tableId, order) => {
    set((state) => ({
      tables: state.tables.map((table) =>
        table.id === tableId
          ? {
              ...table,
              orders: [...table.orders, order],
              totalAmount: table.totalAmount + order.price,
            }
          : table
      ),
    }))
  },
  
  removeOrderFromTable: (tableId, orderId) => {
    set((state) => ({
      tables: state.tables.map((table) => {
        if (table.id !== tableId) return table
        const orderToRemove = table.orders.find((o) => o.id === orderId)
        return {
          ...table,
          orders: table.orders.filter((o) => o.id !== orderId),
          totalAmount: table.totalAmount - (orderToRemove?.price ?? 0),
        }
      }),
    }))
  },
  
  clearTable: (tableId) => {
    set((state) => ({
      tables: state.tables.map((table) =>
        table.id === tableId
          ? { ...table, status: 'available' as const, orders: [], totalAmount: 0, customerName: undefined, startTime: undefined }
          : table
      ),
    }))
  },
  
  setCustomerName: (tableId, name) => {
    set((state) => ({
      tables: state.tables.map((table) =>
        table.id === tableId ? { ...table, customerName: name } : table
      ),
    }))
  },
}))

// Product data
export const products: Product[] = [
  // Cafés
  {
    id: 'espresso',
    name: 'Espresso',
    description: 'Café concentrado con crema dorada, intenso y aromático',
    price: 550,
    image: 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=400&h=400&fit=crop',
    category: 'coffee',
    sizes: [
      { name: 'Simple', price: 550 },
      { name: 'Doble', price: 700 },
    ],
  },
  {
    id: 'cortado',
    name: 'Cortado',
    description: 'Espresso cortado con un toque de leche cremosa',
    price: 650,
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=400&fit=crop',
    category: 'coffee',
  },
  {
    id: 'cafe-con-leche',
    name: 'Café con Leche',
    description: 'Clásico argentino, café suave con leche espumada',
    price: 750,
    image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=400&h=400&fit=crop',
    category: 'coffee',
    sizes: [
      { name: 'Chico', price: 750 },
      { name: 'Grande', price: 950 },
    ],
  },
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    description: 'Espresso con leche vaporizada y espuma cremosa',
    price: 850,
    image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&h=400&fit=crop',
    category: 'coffee',
  },
  {
    id: 'latte',
    name: 'Latte',
    description: 'Café suave con abundante leche cremosa',
    price: 900,
    image: 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=400&h=400&fit=crop',
    category: 'coffee',
    sizes: [
      { name: 'Regular', price: 900 },
      { name: 'Grande', price: 1100 },
    ],
  },
  {
    id: 'americano',
    name: 'Americano',
    description: 'Espresso diluido en agua caliente, suave y aromático',
    price: 600,
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&h=400&fit=crop',
    category: 'coffee',
  },
  {
    id: 'flat-white',
    name: 'Flat White',
    description: 'Espresso con microespuma de leche, textura sedosa',
    price: 950,
    image: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?w=400&h=400&fit=crop',
    category: 'coffee',
  },
  {
    id: 'mocha',
    name: 'Mocha',
    description: 'Café con chocolate premium y crema batida',
    price: 1050,
    image: 'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=400&h=400&fit=crop',
    category: 'coffee',
  },
  // Alfajores
  {
    id: 'alfajor-maicena',
    name: 'Alfajor de Maicena',
    description: 'Clásico alfajor argentino con dulce de leche y coco',
    price: 450,
    image: 'https://images.unsplash.com/photo-1558326567-98ae2405596b?w=400&h=400&fit=crop',
    category: 'alfajores',
  },
  {
    id: 'alfajor-chocolate',
    name: 'Alfajor de Chocolate',
    description: 'Bañado en chocolate con dulce de leche cremoso',
    price: 650,
    image: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?w=400&h=400&fit=crop',
    category: 'alfajores',
  },
  {
    id: 'alfajor-havanna',
    name: 'Alfajor Havanna',
    description: 'El famoso alfajor marplatense, premium con chocolate',
    price: 900,
    image: 'https://images.unsplash.com/photo-1548848221-0c2e497ed557?w=400&h=400&fit=crop',
    category: 'alfajores',
  },
  {
    id: 'alfajores-caja-6',
    name: 'Caja Alfajores x6',
    description: 'Surtido de alfajores artesanales para compartir',
    price: 3600,
    image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=400&h=400&fit=crop',
    category: 'alfajores',
  },
  {
    id: 'alfajores-caja-12',
    name: 'Caja Alfajores x12',
    description: 'Pack familiar de alfajores surtidos premium',
    price: 6500,
    image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&h=400&fit=crop',
    category: 'alfajores',
  },
  // Postres
  {
    id: 'medialunas',
    name: 'Medialunas (x3)',
    description: 'Medialunas de manteca recién horneadas',
    price: 900,
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&h=400&fit=crop',
    category: 'desserts',
  },
  {
    id: 'torta-chocolate',
    name: 'Torta de Chocolate',
    description: 'Porción de torta húmeda con ganache de chocolate',
    price: 2500,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=400&fit=crop',
    category: 'desserts',
  },
  {
    id: 'cheesecake',
    name: 'Cheesecake de Dulce de Leche',
    description: 'Cremoso cheesecake con dulce de leche argentino',
    price: 2800,
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400&h=400&fit=crop',
    category: 'desserts',
  },
]

// Store locations
export interface StoreLocation {
  id: string
  name: string
  address: string
  lat: number
  lng: number
  phone: string
  hours: string
  features: string[]
}

export const storeLocations: StoreLocation[] = [
  {
    id: 'palermo',
    name: 'Café Argentina - Palermo',
    address: 'Av. Santa Fe 3253, Palermo, CABA',
    lat: -34.5875,
    lng: -58.4108,
    phone: '+54 11 4821-5555',
    hours: 'Lun-Vie 7:00-22:00, Sáb-Dom 8:00-23:00',
    features: ['WiFi Gratis', 'Terraza', 'Pet Friendly'],
  },
  {
    id: 'recoleta',
    name: 'Café Argentina - Recoleta',
    address: 'Av. Callao 1234, Recoleta, CABA',
    lat: -34.5933,
    lng: -58.3933,
    phone: '+54 11 4812-3333',
    hours: 'Lun-Vie 6:30-21:00, Sáb-Dom 8:00-22:00',
    features: ['WiFi Gratis', 'Estacionamiento'],
  },
  {
    id: 'san-telmo',
    name: 'Café Argentina - San Telmo',
    address: 'Defensa 1098, San Telmo, CABA',
    lat: -34.6205,
    lng: -58.3716,
    phone: '+54 11 4300-7777',
    hours: 'Todos los días 8:00-00:00',
    features: ['WiFi Gratis', 'Shows en Vivo', 'Terraza'],
  },
  {
    id: 'puerto-madero',
    name: 'Café Argentina - Puerto Madero',
    address: 'Alicia Moreau de Justo 750, Puerto Madero, CABA',
    lat: -34.6118,
    lng: -58.3636,
    phone: '+54 11 4315-9999',
    hours: 'Lun-Vie 7:00-23:00, Sáb-Dom 9:00-00:00',
    features: ['WiFi Gratis', 'Vista al Río', 'Estacionamiento'],
  },
  {
    id: 'belgrano',
    name: 'Café Argentina - Belgrano',
    address: 'Av. Cabildo 2040, Belgrano, CABA',
    lat: -34.5614,
    lng: -58.4556,
    phone: '+54 11 4788-2222',
    hours: 'Lun-Vie 7:00-21:00, Sáb-Dom 8:00-22:00',
    features: ['WiFi Gratis', 'Área Infantil'],
  },
]

'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  Users,
  Clock,
  Receipt,
  X,
  Plus,
  Coffee,
  Trash2,
  CreditCard,
  Search,
  CheckCircle,
  XCircle,
  DollarSign,
  QrCode,
  Landmark,
  User,
  Phone,
  Edit2,
  Wifi,
  WifiOff,
  Settings,
  Minus,
  Calendar,
  ShoppingCart,
  Save,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { useSocket } from '@/hooks/useSocket'
import { motion } from 'framer-motion'
import { Table, tablesService } from '@/lib/api/api-tables'
import { cn } from '@/lib/utils'
import { DialogDescription } from '@radix-ui/react-dialog'
import { Separator } from '@/components/ui/separator'
import { Product, productsService } from '@/lib/api/api-products'
import { PageHeader } from '@/components/dashboard/PageHeader'
import Loading from '@/components/dashboard/Loading'

const paymentMethodIcons = {
  CASH: DollarSign,
  CARD: CreditCard,
  QR: QrCode,
  TRANSFER: Landmark
}

const paymentMethodLabels = {
  CASH: 'Efectivo',
  CARD: 'Tarjeta',
  QR: 'QR',
  TRANSFER: 'Transferencia'
}

const statusColors = {
  AVAILABLE: 'bg-green-500/20 text-green-400 border-green-500/30',
  OCCUPIED: 'bg-red-500/20 text-red-400 border-red-500/30',
  RESERVED: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
}

const statusIcons = {
  AVAILABLE: CheckCircle,
  OCCUPIED: XCircle,
  RESERVED: Clock
}

const statusLabels = {
  AVAILABLE: 'Disponible',
  OCCUPIED: 'Ocupada',
  RESERVED: 'Reservada'
}

export default function MesasPage() {
  const [tables, setTables] = useState<Table[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)
  const [showAddOrder, setShowAddOrder] = useState(false)
  const [newCustomerName, setNewCustomerName] = useState('')
  const [searchProduct, setSearchProduct] = useState('')
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('CASH')
  const [currentPage, setCurrentPage] = useState(1)
  const [reserveDialogOpen, setReserveDialogOpen] = useState(false)
  const [editTableDialogOpen, setEditTableDialogOpen] = useState(false)
  const [editingTable, setEditingTable] = useState<Table | null>(null)
  const [editFormData, setEditFormData] = useState({
    name: '',
    number: '',
    area: 'main' as 'main' | 'bar' | 'terrace' | 'vip'
  })
  const [reserveData, setReserveData] = useState({
    customerName: '',
    customerPhone: '',
    reservationTime: '',
    numberOfPeople: '2'
  })
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quantityDialogOpen, setQuantityDialogOpen] = useState(false)
  const [productQuantity, setProductQuantity] = useState(1)
  const itemsPerPage = 8
  const { subscribe, events, isConnected } = useSocket()

  // Carga inicial de datos
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [tablesData, productsData] = await Promise.all([
        tablesService.getAll(),
        productsService.getAll({ published: true })
      ])
      setTables(tablesData.tables)
      setProducts(productsData.products || [])
    } catch (error) {
      console.error('Error al cargar datos:', error)
      toast.error('Error al cargar los datos')
    } finally {
      setLoading(false)
    }
  }

  // Suscribirse a eventos de WebSocket
  useEffect(() => {
    if (!subscribe) return

    const handleUpdateTable = (data: { table: Table }) => {
      console.log('🔄 Mesa actualizada:', data)
      if (data.table) {
        setTables(prevTables =>
          prevTables.map(table =>
            table.id === data.table.id ? data.table : table
          )
        )
        if (selectedTable?.id === data.table.id) {
          setSelectedTable(data.table)
        }
      }
    }

    const unsubscribe = subscribe(events.UPDATE_TABLE, handleUpdateTable)
    return () => unsubscribe()
  }, [subscribe, events, selectedTable])

  const initializeTables = async () => {
    try {
      await tablesService.initialize()
      toast.success('Mesas inicializadas correctamente')
      await loadData()
    } catch (error) {
      toast.error('Error al inicializar mesas')
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(price)
  }

  // Actualizar una mesa localmente
  const updateTableLocally = (updatedTable: Table) => {
    setTables(prevTables =>
      prevTables.map(table =>
        table.id === updatedTable.id ? updatedTable : table
      )
    )
    if (selectedTable?.id === updatedTable.id) {
      setSelectedTable(updatedTable)
    }
  }

  const handleOccupyTable = async () => {
    if (!selectedTable) return

    try {
      const response = await tablesService.updateStatus(selectedTable.id, 'OCCUPIED')
      toast.success('Mesa ocupada correctamente')
      if (response.table) {
        updateTableLocally(response.table)
      }
      setSelectedTable(null)
      setNewCustomerName('')
    } catch (error) {
      toast.error('Error al ocupar la mesa')
    }
  }

  const handleReserveTable = async () => {
    if (!selectedTable) return

    if (!reserveData.customerName) {
      toast.error('Por favor, ingresa el nombre del cliente')
      return
    }

    try {
      const response = await tablesService.reserve(selectedTable.id, reserveData.customerName)
      toast.success(`Mesa ${selectedTable.name} reservada para ${reserveData.customerName}`)
      if (response.table) {
        updateTableLocally(response.table)
      }
      setReserveDialogOpen(false)
      setSelectedTable(null)
      setReserveData({
        customerName: '',
        customerPhone: '',
        reservationTime: '',
        numberOfPeople: '2'
      })
    } catch (error) {
      toast.error('Error al reservar la mesa')
    }
  }

  const handleCancelReservation = async () => {
    if (!selectedTable) return

    try {
      const response = await tablesService.updateStatus(selectedTable.id, 'AVAILABLE')
      toast.success('Reserva cancelada')
      if (response.table) {
        updateTableLocally(response.table)
      }
      setSelectedTable(null)
    } catch (error) {
      toast.error('Error al cancelar la reserva')
    }
  }

  const handleEditTable = async () => {
    if (!editingTable) return

    try {
      const response = await tablesService.update(editingTable.id, {
        name: editFormData.name,
        number: parseInt(editFormData.number),
        area: editFormData.area,
      })
      toast.success('Mesa actualizada correctamente')
      if (response.table) {
        updateTableLocally(response.table)
      }
      setEditTableDialogOpen(false)
      setEditingTable(null)
    } catch (error) {
      toast.error('Error al actualizar la mesa')
    }
  }

  const openEditDialog = (table: Table, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingTable(table)
    setEditFormData({
      name: table.name,
      number: table.number.toString(),
      area: table.area as 'main' | 'bar' | 'terrace' | 'vip'
    })
    setEditTableDialogOpen(true)
  }

  const openQuantityDialog = (product: Product) => {
    setSelectedProduct(product)
    setProductQuantity(1)
    setQuantityDialogOpen(true)
  }

  const handleAddOrderWithQuantity = async () => {
    if (!selectedTable || !selectedProduct) return

    try {
      const response = await tablesService.addOrder(selectedTable.id, [
        { productId: selectedProduct.id, quantity: productQuantity }
      ])
      toast.success(`${productQuantity} x ${selectedProduct.name} agregado al pedido`)

      if (response.table) {
        await tablesService.updateStatus(selectedTable.id, 'OCCUPIED')
        updateTableLocally(response.table)
      }
      setQuantityDialogOpen(false)
      setSelectedProduct(null)
      setProductQuantity(1)
    } catch (error) {
      console.error('Error:', error)
      toast.error('Error al agregar el pedido')
    }
  }

  const handleAddOrderFast = async (product: Product) => {
    if (!selectedTable) return

    try {
      const response = await tablesService.addOrder(selectedTable.id, [
        { productId: product.id, quantity: 1 }
      ])
      toast.success(`${product.name} agregado al pedido`)

      if (response.table) {
        await tablesService.updateStatus(selectedTable.id, 'OCCUPIED')
        updateTableLocally(response.table)
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Error al agregar el pedido')
    }
  }

  const handleRemoveOrder = async (orderId: string) => {
    if (!selectedTable) return

    try {
      const response = await tablesService.removeOrder(selectedTable.id, orderId)
      toast.success('Producto eliminado del pedido')

      if (response.table) {
        if (response.table.orders.length === 0) {
          await tablesService.updateStatus(selectedTable.id, 'AVAILABLE')
        }
        updateTableLocally(response.table)
      }
    } catch (error) {
      toast.error('Error al eliminar el pedido')
    }
  }

  const handleCloseTable = async () => {
    if (!selectedTable) return

    try {
      const response = await tablesService.close(selectedTable.id)
      toast.success('Mesa cerrada y venta registrada correctamente')
      if (response.table) {
        updateTableLocally(response.table)
      }
      setSelectedTable(null)
    } catch (error) {
      toast.error('Error al cerrar la mesa')
    }
  }

  const handleOpenPaymentDialog = () => {
    const currentTable = tables.find(t => t.id === selectedTable?.id)
    if (currentTable) {
      setSelectedTable(currentTable)
      setPaymentDialogOpen(true)
    }
  }

  const handleProcessPayment = async () => {
    if (!selectedTable) return

    try {
      toast.success(`Pago procesado con ${paymentMethodLabels[selectedPaymentMethod as keyof typeof paymentMethodLabels]}`)
      const response = await tablesService.close(selectedTable.id)
      if (response.table) {
        updateTableLocally(response.table)
      }
      setPaymentDialogOpen(false)
      setSelectedTable(null)
    } catch (error) {
      toast.error('Error al procesar el pago')
    }
  }

  const filteredProducts = useMemo(() => {
    return products.filter(product =>
      product.name.toLowerCase().includes(searchProduct.toLowerCase())
    )
  }, [products, searchProduct])

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)

  const currentSelectedTable = selectedTable
    ? tables.find((t) => t.id === selectedTable.id) || null
    : null

  const occupiedTables = tables.filter((t) => t.status === 'OCCUPIED').length
  const availableTables = tables.filter((t) => t.status === 'AVAILABLE').length
  const reservedTables = tables.filter((t) => t.status === 'RESERVED').length
  const totalRevenue = tables.reduce((sum, t) => sum + t.totalAmount, 0)

  // Separar mesas por área
  const mainTables = tables.filter(t => t.area === 'main')
  const barTables = tables.filter(t => t.area === 'bar')
  const terraceTables = tables.filter(t => t.area === 'terrace')
  const vipTables = tables.filter(t => t.area === 'vip')

  if (loading) {
    return (
      <Loading />
    )
  }

  if (tables.length === 0) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <Card className="bg-gray-800/50 border-white/10 max-w-md text-center">
          <CardContent className="p-8">
            <Coffee className="h-16 w-16 mx-auto text-amber-400 mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">No hay mesas configuradas</h2>
            <p className="text-white/60 mb-6">
              Es necesario inicializar las mesas para comenzar a usarlas.
            </p>
            <Button onClick={initializeTables} className="bg-amber-500 hover:bg-amber-600 text-gray-900">
              Inicializar Mesas
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6">
      <PageHeader
        title="Gestión de Mesas"
        highlightedWord='de Mesas'
        description="Visualiza el estado de las mesas y los pedidos en tiempo real"
        actions={[
          {
            label: isConnected ? "Tiempo real" : "Reconectando...",
            icon: isConnected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />,
            onClick: () => { },
            disabled: true,
            variant: 'outline'
          },
          {
            label: "Administrar Mesas",
            icon: <Settings className="h-3.5 w-3.5" />,
            onClick: () => window.location.href = '/dashboard/tables-admin',
            variant: 'outline'
          }
        ]}
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Mesas Ocupadas</p>
                <p className="text-white font-bold text-2xl">{occupiedTables}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-red-500/20 flex items-center justify-center">
                <Users className="h-6 w-6 text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Mesas Disponibles</p>
                <p className="text-white font-bold text-2xl">{availableTables}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                <Coffee className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Mesas Reservadas</p>
                <p className="text-white font-bold text-2xl">{reservedTables}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                <Clock className="h-6 w-6 text-yellow-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Ventas Activas</p>
                <p className="text-white font-bold text-2xl">{formatPrice(totalRevenue)}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-amber-500/20 flex items-center justify-center">
                <Receipt className="h-6 w-6 text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Plano del Local */}
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="bg-gray-800/50 border-white/10 py-3">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">Plano del Local</CardTitle>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-green-500" />
                    <span className="text-white/60">Disponible</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500" />
                    <span className="text-white/60">Ocupada</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-yellow-500" />
                    <span className="text-white/60">Reservada</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Salón Principal - Cuadradas tradicionales */}
              {mainTables.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">Salón Principal</p>
                  <div className="grid grid-cols-5 gap-2">
                    {mainTables.map((table, index) => {
                      const StatusIcon = statusIcons[table.status]
                      return (
                        <motion.div
                          key={table.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.2, delay: index * 0.03 }}
                          className="relative group"
                        >
                          <div
                            onClick={() => setSelectedTable(table)}
                            className={cn(
                              'aspect-square rounded-xl border-2 transition-all hover:scale-105 cursor-pointer flex flex-col items-center justify-center p-1',
                              currentSelectedTable?.id === table.id ? 'ring-2 ring-amber-500 ring-offset-2 ring-offset-gray-800' : '',
                              table.status === 'AVAILABLE' ? 'border-green-500/30 bg-green-500/10' :
                                table.status === 'OCCUPIED' ? 'border-red-500/30 bg-red-500/10' : 'border-yellow-500/30 bg-yellow-500/10'
                            )}
                          >
                            <StatusIcon className={cn(
                              'h-3.5 w-3.5 mb-0.5',
                              table.status === 'AVAILABLE' ? 'text-green-400' : table.status === 'OCCUPIED' ? 'text-red-400' : 'text-yellow-400'
                            )} />
                            <span className="text-[11px] font-medium text-white">{table.name}</span>
                            {table.status === 'OCCUPIED' && table.totalAmount > 0 && (
                              <span className="text-[10px] text-amber-400 font-bold mt-0.5">{formatPrice(table.totalAmount)}</span>
                            )}
                          </div>
                          <button
                            onClick={(e) => openEditDialog(table, e)}
                            className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-gray-700 hover:bg-amber-500 text-white/60 hover:text-white opacity-0 group-hover:opacity-100 transition-all z-10"
                          >
                            <Edit2 className="h-2.5 w-2.5" />
                          </button>
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Barra - Rectangulares y ultra compactas */}
              {barTables.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">Barra</p>
                  <div className="flex gap-2 flex-wrap">
                    {barTables.map((table, index) => {
                      const StatusIcon = statusIcons[table.status]
                      return (
                        <motion.div
                          key={table.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.2, delay: index * 0.03 }}
                          className="relative group"
                        >
                          <div
                            onClick={() => setSelectedTable(table)}
                            className={cn(
                              'w-20 h-11 rounded-lg border-2 transition-all hover:scale-105 cursor-pointer flex items-center justify-center gap-1.5 px-2',
                              currentSelectedTable?.id === table.id ? 'ring-2 ring-amber-500 ring-offset-2 ring-offset-gray-800' : '',
                              table.status === 'AVAILABLE' ? 'border-green-500/30 bg-green-500/10' :
                                table.status === 'OCCUPIED' ? 'border-red-500/30 bg-red-500/10' : 'border-yellow-500/30 bg-yellow-500/10'
                            )}
                          >
                            <StatusIcon className={cn(
                              'h-3 w-3 shrink-0',
                              table.status === 'AVAILABLE' ? 'text-green-400' : table.status === 'OCCUPIED' ? 'text-red-400' : 'text-yellow-400'
                            )} />
                            <div className="flex flex-col items-start leading-none">
                              <span className="text-[11px] font-medium text-white">{table.name}</span>
                              {table.status === 'OCCUPIED' && table.totalAmount > 0 && (
                                <span className="text-[9px] text-amber-400 font-bold mt-0.5">{formatPrice(table.totalAmount)}</span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={(e) => openEditDialog(table, e)}
                            className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-gray-700 hover:bg-amber-500 text-white/60 hover:text-white opacity-0 group-hover:opacity-100 transition-all z-10"
                          >
                            <Edit2 className="h-2.5 w-2.5" />
                          </button>
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Terraza - Redondas */}
              {terraceTables.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">Terraza</p>
                  <div className="grid grid-cols-5 gap-2"> {/* Aumentado a 5 columnas para mayor compresión */}
                    {terraceTables.map((table, index) => {
                      const StatusIcon = statusIcons[table.status]
                      return (
                        <motion.div
                          key={table.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.2, delay: index * 0.03 }}
                          className="relative group"
                        >
                          <div
                            onClick={() => setSelectedTable(table)}
                            className={cn(
                              'aspect-square rounded-full border-2 transition-all hover:scale-105 cursor-pointer flex flex-col items-center justify-center p-1',
                              currentSelectedTable?.id === table.id ? 'ring-2 ring-amber-500 ring-offset-2 ring-offset-gray-800' : '',
                              table.status === 'AVAILABLE' ? 'border-green-500/30 bg-green-500/10' :
                                table.status === 'OCCUPIED' ? 'border-red-500/30 bg-red-500/10' : 'border-yellow-500/30 bg-yellow-500/10'
                            )}
                          >
                            <StatusIcon className={cn(
                              'h-3.5 w-3.5 mb-0.5',
                              table.status === 'AVAILABLE' ? 'text-green-400' : table.status === 'OCCUPIED' ? 'text-red-400' : 'text-yellow-400'
                            )} />
                            <span className="text-[11px] font-medium text-white">{table.name}</span>
                            {table.status === 'OCCUPIED' && table.totalAmount > 0 && (
                              <span className="text-[9px] text-amber-400 font-bold truncate max-w-[45px]">{formatPrice(table.totalAmount)}</span>
                            )}
                          </div>
                          <button
                            onClick={(e) => openEditDialog(table, e)}
                            className="absolute top-0 right-0 p-1 rounded-full bg-gray-700 hover:bg-amber-500 text-white/60 hover:text-white opacity-0 group-hover:opacity-100 transition-all z-10"
                          >
                            <Edit2 className="h-2.5 w-2.5" />
                          </button>
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* VIP - Lounge de categoría, bordes más suaves y estilizados */}
              {vipTables.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-semibold text-amber-400/60 uppercase tracking-wider mb-2">Zona VIP</p>
                  <div className="grid grid-cols-4 gap-2"> {/* Pasado de 2 a 4 columnas para que queden compactas */}
                    {vipTables.map((table, index) => {
                      const StatusIcon = statusIcons[table.status]
                      return (
                        <motion.div
                          key={table.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.2, delay: index * 0.03 }}
                          className="relative group"
                        >
                          <div
                            onClick={() => setSelectedTable(table)}
                            className={cn(
                              'aspect-[1.4] rounded-2xl border-2 transition-all hover:scale-105 cursor-pointer flex flex-col items-center justify-center p-1.5 shadow-sm',
                              currentSelectedTable?.id === table.id
                                ? 'ring-2 ring-amber-500 ring-offset-2 ring-offset-gray-800'
                                : 'shadow-amber-500/5', // Destello premium sutil
                              table.status === 'AVAILABLE' ? 'border-green-500/40 bg-green-500/5' :
                                table.status === 'OCCUPIED' ? 'border-red-500/40 bg-red-500/5' : 'border-yellow-500/40 bg-yellow-500/5'
                            )}
                          >
                            <StatusIcon className={cn(
                              'h-3.5 w-3.5 mb-0.5',
                              table.status === 'AVAILABLE' ? 'text-green-400' : table.status === 'OCCUPIED' ? 'text-red-400' : 'text-yellow-400'
                            )} />
                            <span className="text-[11px] font-bold text-amber-100">{table.name}</span>
                            {table.status === 'OCCUPIED' && table.totalAmount > 0 && (
                              <span className="text-[10px] text-amber-400 font-bold mt-0.5">{formatPrice(table.totalAmount)}</span>
                            )}
                          </div>
                          <button
                            onClick={(e) => openEditDialog(table, e)}
                            className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-gray-700 hover:bg-amber-500 text-white/60 hover:text-white opacity-0 group-hover:opacity-100 transition-all z-10"
                          >
                            <Edit2 className="h-2.5 w-2.5" />
                          </button>
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Panel lateral de detalles de mesa */}
        <div>
          {currentSelectedTable ? (
            <Card className="bg-gray-800/50 border-white/10 sticky top-24 py-3">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-white">
                    {currentSelectedTable.name}
                    <Badge className={statusColors[currentSelectedTable.status]}>
                      <span className="flex items-center gap-1">
                        {statusLabels[currentSelectedTable.status]}
                      </span>
                    </Badge>
                  </CardTitle>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => openEditDialog(currentSelectedTable, e)}
                      className="text-white/60 hover:text-white"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setSelectedTable(null)} className="text-white/60 hover:text-white">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {currentSelectedTable.status === 'AVAILABLE' ? (
                  <div className="space-y-4">
                    <div className="rounded-lg bg-green-500/10 border border-green-500/30 p-4 text-center">
                      <CheckCircle className="h-8 w-8 text-green-400 mx-auto mb-2" />
                      <p className="text-green-400 font-medium">Mesa disponible</p>
                      <p className="text-sm text-white/60 mt-1">
                        Lista para recibir clientes
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="customerName" className="text-white">Nombre del cliente</Label>
                      <Input
                        id="customerName"
                        value={newCustomerName}
                        onChange={(e) => setNewCustomerName(e.target.value)}
                        placeholder="Nombre del cliente"
                        className="bg-gray-900/50 border-white/10 text-white"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={handleOccupyTable}>
                        <Users className="h-4 w-4 mr-2" />
                        Ocupar
                      </Button>
                      <Button
                        className="flex-1 bg-yellow-600 hover:bg-yellow-700"
                        onClick={() => setReserveDialogOpen(true)}
                      >
                        <Calendar className="h-4 w-4 mr-2" />
                        Reservar
                      </Button>
                    </div>
                  </div>
                ) : currentSelectedTable.status === 'RESERVED' ? (
                  <div className="space-y-4">
                    <div className="rounded-lg bg-yellow-500/10 border border-yellow-500/30 p-4 text-center">
                      <Clock className="h-8 w-8 text-yellow-400 mx-auto mb-2" />
                      <p className="text-yellow-400 font-medium">Mesa Reservada</p>
                      <p className="text-sm text-white/60 mt-1">
                        {currentSelectedTable.customerName || 'Cliente pendiente'}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1 border-white/20 text-white/70 hover:text-white"
                        onClick={handleCancelReservation}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Cancelar Reserva
                      </Button>
                      <Button
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        onClick={handleOccupyTable}
                      >
                        <Users className="h-4 w-4 mr-2" />
                        Confirmar Llegada
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                      <div>
                        <p className="text-sm text-white/50">Cliente</p>
                        <p className="font-medium text-white">
                          {currentSelectedTable.customerName || 'Sin nombre'}
                        </p>
                      </div>
                      {currentSelectedTable.startTime && (
                        <div className="text-right">
                          <p className="text-sm text-white/50">Desde</p>
                          <p className="font-medium text-white">
                            {new Date(currentSelectedTable.startTime).toLocaleTimeString()}
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <p className="font-medium text-white">Pedidos</p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setShowAddOrder(!showAddOrder)}
                          className="border-white/20 text-white/70 hover:text-white"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Agregar
                        </Button>
                      </div>

                      {showAddOrder && (
                        <div className="mb-3 p-3 border border-white/10 rounded-lg space-y-2">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40" />
                            <Input
                              placeholder="Buscar producto..."
                              value={searchProduct}
                              onChange={(e) => setSearchProduct(e.target.value)}
                              className="pl-9 bg-gray-900/50 border-white/10 text-white placeholder:text-white/40"
                            />
                          </div>
                          <div className="space-y-1 max-h-48 overflow-y-auto">
                            {paginatedProducts.map((product) => (
                              <div
                                key={product.id}
                                className="flex items-center justify-between p-2 text-sm rounded hover:bg-gray-700/50 transition-colors group"
                              >
                                <span className="text-white">{product.name}</span>
                                <div className="flex items-center gap-2">
                                  <span className="text-amber-400 font-medium">
                                    {formatPrice(product.price)}
                                  </span>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => openQuantityDialog(product)}
                                    className="h-6 w-6 p-0 text-amber-400 hover:text-amber-300 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                    title="Agregar cantidad"
                                  >
                                    <ShoppingCart className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                            {filteredProducts.length === 0 && (
                              <p className="text-center text-white/40 text-sm py-2">
                                No se encontraron productos
                              </p>
                            )}
                          </div>

                          {/* Paginación */}
                          {totalPages > 1 && (
                            <div className="flex items-center justify-between pt-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                disabled={currentPage === 1}
                                className="text-white/60 hover:text-white"
                              >
                                <ChevronLeft className="h-4 w-4" />
                              </Button>
                              <span className="text-xs text-white/60">
                                Página {currentPage} de {totalPages}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                disabled={currentPage === totalPages}
                                className="text-white/60 hover:text-white"
                              >
                                <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      )}

                      {currentSelectedTable.orders.length === 0 ? (
                        <p className="text-sm text-white/40 text-center py-4">
                          Sin pedidos aún
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                          {currentSelectedTable.orders.map((order) => (
                            <div
                              key={order.id}
                              className="flex items-center justify-between p-2 bg-gray-900/50 rounded-lg"
                            >
                              <div>
                                <p className="text-sm font-medium text-white">
                                  {order.product?.name || 'Producto'}
                                </p>
                                <p className="text-xs text-white/50">
                                  x{order.quantity} - {formatPrice(order.price)} c/u
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-amber-400">
                                  {formatPrice(order.subtotal)}
                                </span>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-6 w-6 text-white/40 hover:text-red-400"
                                  onClick={() => handleRemoveOrder(order.id)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <Separator className="bg-white/10" />

                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold text-white">Total</span>
                      <span className="text-2xl font-bold text-amber-400">
                        {formatPrice(currentSelectedTable.totalAmount)}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1 border-white/20 text-white/70 hover:text-white"
                        onClick={handleCloseTable}
                      >
                        <Receipt className="h-4 w-4 mr-2" />
                        Cerrar Cuenta
                      </Button>
                      <Button
                        className="flex-1 bg-amber-500 hover:bg-amber-600 text-gray-900"
                        onClick={handleOpenPaymentDialog}
                      >
                        <CreditCard className="h-4 w-4 mr-2" />
                        Cobrar
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-gray-800/50 border-white/10">
              <CardContent className="py-12">
                <div className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-700/50">
                    <Coffee className="h-8 w-8 text-white/40" />
                  </div>
                  <p className="mt-4 text-lg font-medium text-white">
                    Selecciona una mesa
                  </p>
                  <p className="mt-1 text-sm text-white/50">
                    Haz clic en una mesa para ver sus detalles y pedidos
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Quantity Dialog */}
      <Dialog open={quantityDialogOpen} onOpenChange={setQuantityDialogOpen}>
        <DialogContent className="border-[#262626] text-white max-w-sm" style={{ background: 'var(--color-gray-800)' }}>

          <DialogHeader className="text-center space-y-2 pb-2">
            <DialogTitle className="text-lg font-semibold tracking-tight text-white">
              Seleccionar cantidad
            </DialogTitle>
            <DialogDescription className="text-[#a3a3a3] text-sm font-medium truncate px-4">
              {selectedProduct?.name}
            </DialogDescription>
          </DialogHeader>

          {/* Quantity selector */}
          <div className="flex items-center justify-center gap-6 py-6">
            <Button
              variant="outline"
              size="icon"
              className="h-11 w-11 rounded-full border-[#262626] bg-[var(--color-gray-900)] hover:border-[#f97316]/40 text-white transition-colors"
              onClick={() => setProductQuantity(Math.max(1, productQuantity - 1))}
            >
              <Minus className="h-4 w-4" />
            </Button>

            <div className="flex flex-col items-center gap-1 w-16">
              <span className="text-4xl font-bold text-white tabular-nums leading-none">
                {productQuantity}
              </span>
              <span className="text-[10px] text-[#a3a3a3] uppercase tracking-widest">unid.</span>
            </div>

            <Button
              variant="outline"
              size="icon"
              className="h-11 w-11 rounded-full border-[#262626] bg-[var(--color-gray-900)] hover:border-[#f97316]/40 text-white transition-colors"
              onClick={() => setProductQuantity(productQuantity + 1)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Price summary */}
          <div className="rounded-xl bg-[#1a1a1a] border border-[#262626] px-4 py-3 flex items-center justify-between">
            <div className="text-sm text-[#a3a3a3]">
              <span>{formatPrice(selectedProduct?.price || 0)}</span>
              <span className="mx-1.5 text-[#262626]">×</span>
              <span>{productQuantity}</span>
            </div>
            <span className="text-base font-semibold text-[#f97316]">
              {formatPrice((selectedProduct?.price || 0) * productQuantity)}
            </span>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              variant="ghost"
              onClick={() => setQuantityDialogOpen(false)}
              className="flex-1 text-[#a3a3a3] bg-[#1a1a1a] hover:text-white hover:bg-[#1f1f1f]"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleAddOrderWithQuantity}
              className="flex-1 bg-[#f97316] hover:bg-[#ff8c42] text-[#0a0a0a] font-semibold transition-colors"
            >
              Agregar
            </Button>
          </DialogFooter>

        </DialogContent>
      </Dialog>

      {/* Edit Table Dialog */}
      <Dialog open={editTableDialogOpen} onOpenChange={setEditTableDialogOpen}>
        <DialogContent className="bg-gray-800 border-white/20 text-white">
          <DialogHeader>
            <DialogTitle>Editar Mesa</DialogTitle>
            <DialogDescription className="text-white/60">
              Modifica los datos de la mesa
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Nombre de la mesa</Label>
              <Input
                id="edit-name"
                value={editFormData.name}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
              />
            </div>
            <div>
              <Label htmlFor="edit-number">Número de mesa</Label>
              <Input
                id="edit-number"
                type="number"
                value={editFormData.number}
                onChange={(e) => setEditFormData({ ...editFormData, number: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
              />
            </div>
            <div>
              <Label htmlFor="edit-area">Área</Label>
              <select
                id="edit-area"
                value={editFormData.area}
                onChange={(e) => setEditFormData({ ...editFormData, area: e.target.value as 'main' | 'bar' | 'terrace' | 'vip' })}
                className="w-full p-2 rounded-lg bg-gray-900/50 border border-white/10 text-white focus:outline-none focus:border-amber-500"
              >
                <option value="main">Salón Principal</option>
                <option value="bar">Barra</option>
                <option value="terrace">Terraza</option>
                <option value="vip">VIP</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTableDialogOpen(false)} className="border-white/20">
              Cancelar
            </Button>
            <Button onClick={handleEditTable} className="bg-amber-500 hover:bg-amber-600 text-gray-900">
              <Save className="h-4 w-4 mr-2" />
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="bg-gray-800 border-white/20 text-white max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Procesar Pago</DialogTitle>
            <DialogDescription className="text-white/60">
              Revisa el detalle de la cuenta para la mesa {currentSelectedTable?.name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Resumen de productos */}
            {currentSelectedTable?.orders && currentSelectedTable.orders.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-white/70 text-sm font-medium">Productos</h4>
                <div className="max-h-40 overflow-y-auto space-y-1">
                  {currentSelectedTable.orders.map((order, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-white/70">
                        {order.quantity}x {order.product?.name}
                      </span>
                      <span className="text-white">{formatPrice(order.subtotal)}</span>
                    </div>
                  ))}
                </div>
                <Separator className="bg-white/10" />
              </div>
            )}

            {/* Métodos de pago */}
            <div>
              <h4 className="text-white/70 text-sm font-medium mb-2">Método de pago</h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(paymentMethodLabels).map(([key, label]) => {
                  const Icon = paymentMethodIcons[key as keyof typeof paymentMethodIcons]
                  return (
                    <button
                      key={key}
                      onClick={() => setSelectedPaymentMethod(key)}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-lg border-2 transition-all',
                        selectedPaymentMethod === key
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-white/10 bg-gray-900/50 hover:border-white/20'
                      )}
                    >
                      <Icon className="h-5 w-5 text-white/60" />
                      <span className="text-white text-sm">{label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Desglose completo */}
            <div className="pt-2 border-t border-white/10">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-white/60">Subtotal</span>
                  <span className="text-white">
                    {formatPrice(currentSelectedTable?.totalAmount || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/60">IVA (21%)</span>
                  <span className="text-white">
                    {formatPrice((currentSelectedTable?.totalAmount || 0) * 0.21)}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 mt-2 border-t border-white/10">
                  <span className="text-white font-semibold">Total</span>
                  <span className="text-2xl font-bold text-amber-400">
                    {formatPrice((currentSelectedTable?.totalAmount || 0) * 1.21)}
                  </span>
                </div>
              </div>
            </div>

            {/* Nota adicional */}
            <div className="rounded-lg bg-gray-900/50 p-3 text-xs text-white/40 text-center">
              <p>El comprobante se generará al confirmar el pago</p>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setPaymentDialogOpen(false)} className="border-white/20 flex-1">
              Cancelar
            </Button>
            <Button onClick={handleProcessPayment} className="bg-amber-500 hover:bg-amber-600 text-gray-900 flex-1">
              Confirmar Pago
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reserve Dialog */}
      <Dialog open={reserveDialogOpen} onOpenChange={setReserveDialogOpen}>
        <DialogContent className="bg-gray-800 border-white/20 text-white">
          <DialogHeader>
            <DialogTitle>Reservar Mesa</DialogTitle>
            <DialogDescription className="text-white/60">
              Completa los datos para reservar la mesa {selectedTable?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="customerName">Nombre del cliente *</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40" />
                <Input
                  id="customerName"
                  value={reserveData.customerName}
                  onChange={(e) => setReserveData({ ...reserveData, customerName: e.target.value })}
                  placeholder="Nombre completo"
                  className="pl-9 bg-gray-900/50 border-white/10 text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customerPhone">Teléfono</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40" />
                <Input
                  id="customerPhone"
                  value={reserveData.customerPhone}
                  onChange={(e) => setReserveData({ ...reserveData, customerPhone: e.target.value })}
                  placeholder="Teléfono de contacto"
                  className="pl-9 bg-gray-900/50 border-white/10 text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reservationTime">Hora de reserva</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40" />
                <Input
                  id="reservationTime"
                  type="time"
                  value={reserveData.reservationTime}
                  onChange={(e) => setReserveData({ ...reserveData, reservationTime: e.target.value })}
                  className="pl-9 bg-gray-900/50 border-white/10 text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="numberOfPeople">Número de personas</Label>
              <select
                id="numberOfPeople"
                value={reserveData.numberOfPeople}
                onChange={(e) => setReserveData({ ...reserveData, numberOfPeople: e.target.value })}
                className="w-full p-2 rounded-lg bg-gray-900/50 border border-white/10 text-white focus:outline-none focus:border-amber-500"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                  <option key={num} value={num}>{num} {num === 1 ? 'persona' : 'personas'}</option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReserveDialogOpen(false)} className="border-white/20">
              Cancelar
            </Button>
            <Button onClick={handleReserveTable} className="bg-yellow-500 hover:bg-yellow-600 text-gray-900">
              <Calendar className="h-4 w-4 mr-2" />
              Confirmar Reserva
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
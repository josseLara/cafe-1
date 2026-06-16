'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Eye,
  MoreVertical,
  Clock,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Printer,
  Package,
  Phone,
  User,
  MapPin,
  Coffee,
  RefreshCw,
  QrCode,
  Wifi,
  WifiOff,
  ArrowUp,
  ArrowDown,
  ArrowUpDown
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useSocket } from '@/hooks/useSocket'
import { toast } from 'sonner'
import { PageHeader } from '@/components/dashboard/PageHeader'
import Loading from '@/components/dashboard/Loading'
import { Order, ordersService } from '@/lib/api/api-orders'

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-500/20 text-yellow-400',
  PENDING_PAYMENT: 'bg-yellow-500/20 text-yellow-400',
  CONFIRMED: 'bg-blue-500/20 text-blue-400',
  PREPARING: 'bg-orange-500/20 text-orange-400',
  READY: 'bg-green-500/20 text-green-400',
  COMPLETED: 'bg-green-500/20 text-green-400',
  CANCELLED: 'bg-red-500/20 text-red-400',
}

const statusIcons: Record<string, any> = {
  PENDING: Clock,
  PENDING_PAYMENT: Clock,
  CONFIRMED: CheckCircle,
  PREPARING: Coffee,
  READY: Package,
  COMPLETED: CheckCircle,
  CANCELLED: XCircle,
}

const statusLabels: Record<string, string> = {
  PENDING_PAYMENT: 'Pendiente de pago',
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmado',
  PREPARING: 'En preparación',
  READY: 'Listo para retirar',
  COMPLETED: 'Entregado',
  CANCELLED: 'Cancelado',
}

const statusActions = [
  { status: 'PENDING_PAYMENT', label: 'Pendiente de pago', icon: Clock, color: 'text-yellow-400' },
  { status: 'CONFIRMED', label: 'Confirmar pedido', icon: CheckCircle, color: 'text-blue-400' },
  { status: 'PREPARING', label: 'Comenzar preparación', icon: Coffee, color: 'text-orange-400' },
  { status: 'READY', label: 'Marcar como listo', icon: Package, color: 'text-green-400' },
  { status: 'COMPLETED', label: 'Marcar como entregado', icon: CheckCircle, color: 'text-green-400' },
  { status: 'CANCELLED', label: 'Cancelar pedido', icon: XCircle, color: 'text-red-400' },
]

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<any>('all')
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    ready: 0,
    completed: 0,
    totalRevenue: 0
  })
  
  // Paginación y ordenamiento
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [sortBy, setSortBy] = useState<string>('createdAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const itemsPerPage = 10

  // WebSocket
  const { isConnected, subscribe, events } = useSocket()

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('asc')
    }
    setCurrentPage(1)
  }

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true)
      const result:any = await ordersService.getAll({ 
        status: statusFilter === 'all' ? undefined : statusFilter,
        page: currentPage,
        limit: itemsPerPage,
        sortBy,
        sortOrder,
        search: searchQuery || undefined
      })
      setOrders(result.orders || [])
      setTotalPages(result.pagination?.totalPages || 1)
      setTotalItems(result.pagination?.total || 0)
      setLastUpdate(new Date())
      setStats({
        total: result.stats?.total || 0,
        pending: result.stats?.pending || 0,
        ready: result.stats?.ready || 0,
        completed: result.stats?.completed || 0,
        totalRevenue: result.stats?.totalRevenue || 0
      })
    } catch (error) {
      console.error('Error al cargar pedidos:', error)
      toast.error('Error al cargar los pedidos')
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [statusFilter, currentPage, sortBy, sortOrder, searchQuery])

  // Carga inicial
  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  // Suscribirse a eventos de WebSocket
  useEffect(() => {
    if (!subscribe) return

    const handleNewOrder = (data: any) => {
      console.log('📦 Nuevo pedido recibido:', data)
      toast.info(`Nuevo pedido #${data.order.orderNumber}`, { duration: 5000 })
      loadOrders()
    }

    const handleUpdateOrder = (data: any) => {
      console.log('🔄 Pedido actualizado:', data)
      loadOrders()
    }

    const handleDeleteOrder = (data: any) => {
      console.log('🗑️ Pedido eliminado:', data)
      loadOrders()
    }

    const unsubscribeNew = subscribe(events.NEW_ORDER, handleNewOrder)
    const unsubscribeUpdate = subscribe(events.UPDATE_ORDER, handleUpdateOrder)
    const unsubscribeDelete = subscribe(events.DELETE_ORDER, handleDeleteOrder)

    return () => {
      unsubscribeNew()
      unsubscribeUpdate()
      unsubscribeDelete()
    }
  }, [subscribe, events, loadOrders])

  // Recargar cuando cambia el filtro
  useEffect(() => {
    loadOrders()
  }, [statusFilter, loadOrders])

  const handleManualRefresh = async () => {
    setIsRefreshing(true)
    await loadOrders()
    toast.success('Pedidos actualizados')
  }

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      await ordersService.updateStatus(orderId, newStatus as Order['status'])
      toast.success(`Pedido actualizado a ${statusLabels[newStatus]}`)
      loadOrders()
    } catch (error) {
      toast.error('Error al actualizar el pedido')
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading && orders.length === 0) {
    return <Loading />
  }

  return (
    <div className="p-6">
      <PageHeader
        title="Pedidos Online"
        highlightedWord='Online'
        description="Gestiona los pedidos realizados por los clientes"
        actions={[
          {
            label: isConnected ? "Tiempo real" : "Reconectando...",
            icon: isConnected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />,
            onClick: () => { },
            disabled: true,
            variant: 'outline'
          },
          {
            label: isRefreshing ? "Actualizando..." : "Actualizar",
            icon: <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />,
            onClick: handleManualRefresh,
            disabled: isRefreshing,
            variant: 'outline'
          }
        ]}
      />

      {/* Última actualización */}
      <div className="text-right text-white/30 text-xs mb-2">
        Última actualización: {lastUpdate.toLocaleTimeString()}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Total Pedidos</p>
                <p className="text-white font-bold text-2xl">{stats.total}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Package className="h-6 w-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Pendientes</p>
                <p className="text-white font-bold text-2xl">{stats.pending}</p>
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
                <p className="text-white/50 text-sm">Listos para retirar</p>
                <p className="text-white font-bold text-2xl">{stats.ready}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                <Package className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Entregados</p>
                <p className="text-white font-bold text-2xl">{stats.completed}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-gray-800/50 border-white/10 mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40" />
                <Input
                  placeholder="Buscar por cliente, teléfono o #pedido..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-gray-900/50 border-white/10 text-white placeholder:text-white/40"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px] bg-gray-900/50 border-white/10 text-white">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="PENDING">Pendientes</SelectItem>
                  <SelectItem value="CONFIRMED">Confirmados</SelectItem>
                  <SelectItem value="PREPARING">En preparación</SelectItem>
                  <SelectItem value="READY">Listos</SelectItem>
                  <SelectItem value="COMPLETED">Entregados</SelectItem>
                  <SelectItem value="CANCELLED">Cancelados</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="sm" className="border-white/20 text-white/70 hover:text-white">
              <Calendar className="h-4 w-4 mr-2" />
              Hoy
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card className="bg-gray-800/50 border-white/10">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead 
                  className="text-white/60 cursor-pointer hover:text-white transition-colors select-none"
                  onClick={() => handleSort('orderNumber')}
                >
                  <div className="flex items-center gap-2">
                    #Pedido
                    {sortBy === 'orderNumber' ? (
                      <div className="flex items-center">
                        {sortOrder === 'asc' ? (
                          <ArrowUp className="h-3 w-3 text-amber-400" />
                        ) : (
                          <ArrowDown className="h-3 w-3 text-amber-400" />
                        )}
                      </div>
                    ) : (
                      <ArrowUpDown className="h-3 w-3 text-white/30" />
                    )}
                  </div>
                </TableHead>
                <TableHead 
                  className="text-white/60 cursor-pointer hover:text-white transition-colors select-none"
                  onClick={() => handleSort('customerName')}
                >
                  <div className="flex items-center gap-2">
                    Cliente
                    {sortBy === 'customerName' ? (
                      <div className="flex items-center">
                        {sortOrder === 'asc' ? (
                          <ArrowUp className="h-3 w-3 text-amber-400" />
                        ) : (
                          <ArrowDown className="h-3 w-3 text-amber-400" />
                        )}
                      </div>
                    ) : (
                      <ArrowUpDown className="h-3 w-3 text-white/30" />
                    )}
                  </div>
                </TableHead>
                <TableHead className="text-white/60">Contacto</TableHead>
                <TableHead className="text-white/60">Productos</TableHead>
                <TableHead 
                  className="text-white/60 cursor-pointer hover:text-white transition-colors select-none"
                  onClick={() => handleSort('total')}
                >
                  <div className="flex items-center gap-2">
                    Total
                    {sortBy === 'total' ? (
                      <div className="flex items-center">
                        {sortOrder === 'asc' ? (
                          <ArrowUp className="h-3 w-3 text-amber-400" />
                        ) : (
                          <ArrowDown className="h-3 w-3 text-amber-400" />
                        )}
                      </div>
                    ) : (
                      <ArrowUpDown className="h-3 w-3 text-white/30" />
                    )}
                  </div>
                </TableHead>
                <TableHead 
                  className="text-white/60 cursor-pointer hover:text-white transition-colors select-none"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center gap-2">
                    Estado
                    {sortBy === 'status' ? (
                      <div className="flex items-center">
                        {sortOrder === 'asc' ? (
                          <ArrowUp className="h-3 w-3 text-amber-400" />
                        ) : (
                          <ArrowDown className="h-3 w-3 text-amber-400" />
                        )}
                      </div>
                    ) : (
                      <ArrowUpDown className="h-3 w-3 text-white/30" />
                    )}
                  </div>
                </TableHead>
                <TableHead 
                  className="text-white/60 cursor-pointer hover:text-white transition-colors select-none"
                  onClick={() => handleSort('createdAt')}
                >
                  <div className="flex items-center gap-2">
                    Fecha
                    {sortBy === 'createdAt' ? (
                      <div className="flex items-center">
                        {sortOrder === 'asc' ? (
                          <ArrowUp className="h-3 w-3 text-amber-400" />
                        ) : (
                          <ArrowDown className="h-3 w-3 text-amber-400" />
                        )}
                      </div>
                    ) : (
                      <ArrowUpDown className="h-3 w-3 text-white/30" />
                    )}
                  </div>
                </TableHead>
                <TableHead className="text-white/60 text-right pr-[15px]">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order, index) => {
                const StatusIcon = statusIcons[order.status]
                return (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="border-white/10 hover:bg-white/5 transition-colors"
                  >
                    <TableCell>
                      <span className="font-mono text-sm text-white font-bold">
                        #{ordersService.formatOrderNumber(order.orderNumber)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-white/40" />
                        <span className="text-white">{order.customerName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-white/40" />
                        <span className="text-white/70 text-sm">{order.customerPhone}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-white/70 text-sm">{order.items.length} productos</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-white font-bold">{formatPrice(order.total)}</span>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[order.status]}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {statusLabels[order.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-white/70 text-sm">{formatDate(order.createdAt)}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-white/60 hover:text-white">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => {
                            setSelectedOrder(order)
                            setViewDialogOpen(true)
                          }}>
                            <Eye className="h-4 w-4 mr-2" />
                            Ver Detalles
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            window.open(`/order-tracking/${order.id}`, '_blank')
                          }}>
                            <QrCode className="h-4 w-4 mr-2" />
                            Ver QR
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {statusActions.map((action) => {
                            if (action.status === order.status) return null
                            if (order.status === 'CANCELLED' || order.status === 'COMPLETED') return null
                            const Icon = action.icon
                            return (
                              <DropdownMenuItem
                                key={action.status}
                                onClick={() => handleUpdateStatus(order.id, action.status)}
                                className={action.color}
                              >
                                <Icon className="h-4 w-4 mr-2" />
                                {action.label}
                              </DropdownMenuItem>
                            )
                          })}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </motion.tr>
                )
              })}
            </TableBody>
          </Table>

          {orders.length === 0 && (
            <div className="py-12 text-center">
              <Package className="h-12 w-12 mx-auto text-white/20 mb-4" />
              <p className="text-white/60">No se encontraron pedidos</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-4 border-t border-white/10">
              <p className="text-sm text-white/60">
                Mostrando {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} de {totalItems} pedidos
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="border-white/20 text-white/70"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let pageNum
                    if (totalPages <= 5) {
                      pageNum = i + 1
                    } else if (currentPage <= 3) {
                      pageNum = i + 1
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i
                    } else {
                      pageNum = currentPage - 2 + i
                    }
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className={currentPage === pageNum ? "bg-amber-500" : "border-white/20 text-white/70"}
                      >
                        {pageNum}
                      </Button>
                    )
                  })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="border-white/20 text-white/70"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Order Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="bg-gray-800 border-white/20 text-white max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalles del Pedido #{selectedOrder && ordersService.formatOrderNumber(selectedOrder.orderNumber)}</DialogTitle>
            <DialogDescription className="text-white/60">
              Información completa del pedido
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-900/50 rounded-lg">
                <div>
                  <p className="text-white/50 text-sm">Cliente</p>
                  <p className="text-white">{selectedOrder.customerName}</p>
                </div>
                <div>
                  <p className="text-white/50 text-sm">Teléfono</p>
                  <p className="text-white">{selectedOrder.customerPhone}</p>
                </div>
                {selectedOrder.pickupTime && (
                  <div>
                    <p className="text-white/50 text-sm">Hora retiro</p>
                    <p className="text-white">{selectedOrder.pickupTime}</p>
                  </div>
                )}
                {selectedOrder.branch && (
                  <div>
                    <p className="text-white/50 text-sm">Sucursal</p>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-white/40" />
                      <p className="text-white text-sm">{selectedOrder.branch.name}</p>
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-white/50 text-sm">Fecha</p>
                  <p className="text-white">{formatDate(selectedOrder.createdAt)}</p>
                </div>
                <div>
                  <p className="text-white/50 text-sm">Estado</p>
                  <Badge className={statusColors[selectedOrder.status]}>
                    {statusLabels[selectedOrder.status]}
                  </Badge>
                </div>
              </div>

              <div>
                <h3 className="text-white font-medium mb-3">Productos</h3>
                <div className="space-y-2">
                  {selectedOrder.items.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-gray-900/50 rounded-lg">
                      <div>
                        <p className="text-white">{item.product?.name || 'Producto'}</p>
                        <p className="text-white/50 text-sm">Cantidad: {item.quantity}</p>
                        {item.notes && (
                          <p className="text-white/40 text-xs mt-1">Nota: {item.notes}</p>
                        )}
                      </div>
                      <p className="text-white font-medium">{formatPrice((item.price || 0) * item.quantity)}</p>
                    </div>
                  ))}
                </div>
              </div>

              {selectedOrder.notes && (
                <div className="p-3 bg-gray-900/50 rounded-lg">
                  <p className="text-white/50 text-sm mb-1">Notas adicionales</p>
                  <p className="text-white">{selectedOrder.notes}</p>
                </div>
              )}

              <div className="pt-4 border-t border-white/10">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">Subtotal</span>
                    <span className="text-white">{formatPrice(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">IVA (21%)</span>
                    <span className="text-white">{formatPrice(selectedOrder.tax)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <p className="text-white font-bold">Total</p>
                    <p className="text-2xl font-bold text-amber-400">{formatPrice(selectedOrder.total)}</p>
                  </div>
                </div>
              </div>

              {selectedOrder.qrCode && (
                <div className="text-center pt-4">
                  <p className="text-white/50 text-sm mb-2">Código QR para retiro</p>
                  <img src={selectedOrder.qrCode} alt="QR Code" className="w-32 h-32 mx-auto rounded-lg" />
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setViewDialogOpen(false)} className="bg-gray-700 hover:bg-gray-600">
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
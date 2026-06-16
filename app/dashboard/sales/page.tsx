'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Eye,
  Trash2,
  MoreVertical,
  DollarSign,
  ShoppingBag,
  CreditCard,
  QrCode,
  Landmark,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Calendar,
  Printer,
  Receipt,
  Wifi,
  WifiOff,
  Download,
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
import { getSalesAPI, deleteSaleAPI, updateSaleAPI, type Sale, exportSalesToExcel } from '@/lib/api/api-sales'
import { useSocket } from '@/hooks/useSocket'
import { toast } from 'sonner'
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
  COMPLETED: 'bg-green-500/20 text-green-400',
  PENDING: 'bg-yellow-500/20 text-yellow-400',
  CANCELLED: 'bg-red-500/20 text-red-400',
  REFUNDED: 'bg-orange-500/20 text-orange-400'
}

const statusIcons = {
  COMPLETED: CheckCircle,
  PENDING: Clock,
  CANCELLED: XCircle,
  REFUNDED: RefreshCw
}

const statusLabels = {
  COMPLETED: 'Completado',
  PENDING: 'Pendiente',
  CANCELLED: 'Cancelado',
  REFUNDED: 'Reembolsado'
}

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [paymentFilter, setPaymentFilter] = useState<string>('all')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [saleToDelete, setSaleToDelete] = useState<Sale | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [stats, setStats] = useState({
    total: 0,
    totalAmount: 0,
    completedAmount: 0,
    averageTicket: 0
  })
  const itemsPerPage = 10
  const [sortBy, setSortBy] = useState<string>('createdAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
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

  const loadSales = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getSalesAPI({
        status: statusFilter,
        paymentMethod: paymentFilter,
        page: currentPage,
        limit: itemsPerPage,
        sortBy,
        sortOrder
      })
      setSales(data.sales || [])
      setTotalPages(data.pagination?.totalPages || 1)
      setTotalItems(data.pagination?.total || 0)
      setStats(data.stats || {
        total: 0,
        totalAmount: 0,
        completedAmount: 0,
        averageTicket: 0
      })
    } catch (error) {
      console.error('Error al cargar ventas:', error)
      toast.error('Error al cargar las ventas')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, paymentFilter, currentPage, sortBy, sortOrder])

  // Carga inicial
  useEffect(() => {
    loadSales()
  }, [loadSales])

  // Función para actualizar una venta en el estado local
  const updateSaleInState = (updatedSale: Sale) => {
    setSales(prevSales =>
      prevSales.map(sale =>
        sale.id === updatedSale.id ? updatedSale : sale
      )
    )
  }

  // Función para agregar una nueva venta al estado local
  const addSaleToState = (newSale: Sale) => {
    setSales(prevSales => [newSale, ...prevSales])
    // Actualizar estadísticas
    setStats(prevStats => ({
      ...prevStats,
      total: prevStats.total + 1,
      totalAmount: prevStats.totalAmount + (newSale.total || 0),
      completedAmount: newSale.status === 'COMPLETED'
        ? prevStats.completedAmount + (newSale.total || 0)
        : prevStats.completedAmount,
      averageTicket: (prevStats.totalAmount + (newSale.total || 0)) / (prevStats.total + 1)
    }))
  }

  // Función para eliminar una venta del estado local
  const removeSaleFromState = (saleId: string) => {
    const saleToRemove = sales.find(s => s.id === saleId)
    if (saleToRemove) {
      setSales(prevSales => prevSales.filter(sale => sale.id !== saleId))
      setStats(prevStats => ({
        ...prevStats,
        total: prevStats.total - 1,
        totalAmount: prevStats.totalAmount - (saleToRemove.total || 0),
        completedAmount: saleToRemove.status === 'COMPLETED'
          ? prevStats.completedAmount - (saleToRemove.total || 0)
          : prevStats.completedAmount,
        averageTicket: prevStats.total > 1
          ? (prevStats.totalAmount - (saleToRemove.total || 0)) / (prevStats.total - 1)
          : 0
      }))
    }
  }

  // Suscribirse a eventos de WebSocket con actualización local
  useEffect(() => {
    if (!subscribe) return

    const handleNewSale = (data: any) => {
      console.log('💰 Nueva venta recibida:', data)
      toast.info(`Nueva venta registrada`, { duration: 3000 })
      if (data.sale) {
        addSaleToState(data.sale)
      }
    }

    const handleUpdateSale = (data: any) => {
      console.log('🔄 Venta actualizada:', data)
      if (data.sale) {
        updateSaleInState(data.sale)
        // Actualizar estadísticas si cambió el estado
        if (data.sale.status === 'COMPLETED') {
          setStats(prevStats => ({
            ...prevStats,
            completedAmount: prevStats.completedAmount + (data.sale.total || 0)
          }))
        }
      }
    }

    const handleDeleteSale = (data: any) => {
      console.log('🗑️ Venta eliminada:', data)
      if (data.saleId) {
        removeSaleFromState(data.saleId)
      }
    }

    const unsubscribeNew = subscribe(events.NEW_SALE, handleNewSale)
    const unsubscribeUpdate = subscribe(events.UPDATE_SALE, handleUpdateSale)
    const unsubscribeDelete = subscribe(events.DELETE_SALE, handleDeleteSale)

    return () => {
      unsubscribeNew()
      unsubscribeUpdate()
      unsubscribeDelete()
    }
  }, [subscribe, events])

  const filteredSales = sales.filter(sale =>
    sale.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (sale.waiterName && sale.waiterName.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const paginatedSales = filteredSales.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const handleDelete = async () => {
    if (saleToDelete) {
      try {
        await deleteSaleAPI(saleToDelete.id)
        toast.success('Venta eliminada correctamente')
        removeSaleFromState(saleToDelete.id)
        setDeleteDialogOpen(false)
        setSaleToDelete(null)
      } catch (error) {
        toast.error('Error al eliminar la venta')
      }
    }
  }

  const handleUpdateStatus = async (id: string, status: string) => {
    const saleToUpdate = sales.find(s => s.id === id)
    if (saleToUpdate) {
      const updatedSale = { ...saleToUpdate, status: status as any }
      updateSaleInState(updatedSale)

      if (status === 'COMPLETED' && saleToUpdate.status !== 'COMPLETED') {
        setStats(prevStats => ({
          ...prevStats,
          completedAmount: prevStats.completedAmount + (saleToUpdate.total || 0)
        }))
      } else if (saleToUpdate.status === 'COMPLETED' && status !== 'COMPLETED') {
        setStats(prevStats => ({
          ...prevStats,
          completedAmount: prevStats.completedAmount - (saleToUpdate.total || 0)
        }))
      }
    }

    try {
      await updateSaleAPI(id, { status })
      toast.success(`Venta marcada como ${statusLabels[status as keyof typeof statusLabels]}`)
    } catch (error) {
      if (saleToUpdate) {
        updateSaleInState(saleToUpdate)
        if (saleToUpdate.status === 'COMPLETED') {
          setStats(prevStats => ({
            ...prevStats,
            completedAmount: prevStats.completedAmount + (saleToUpdate.total || 0)
          }))
        }
      }
      toast.error('Error al actualizar el estado')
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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleExportExcel = async () => {
    try {
      await exportSalesToExcel({
        status: statusFilter !== 'all' ? statusFilter : undefined,
      })
      toast.success('Exportación iniciada')
    } catch (error) {
      toast.error('Error al exportar las ventas')
    }
  }

  if (loading && sales.length === 0) {
    return (
      <Loading />
    )
  }

  return (
    <div className="p-6">
      {/* Header con indicador WebSocket */}
      <PageHeader
        title="Ventas"
        highlightedWord="tas"
        description="Historial de transacciones del bar"
        actions={[
          {
            label: isConnected ? "Tiempo real" : "Reconectando...",
            icon: isConnected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />,
            onClick: () => { },
            disabled: true,
            variant: 'outline'
          },
          {
            label: "Exportar Excel",
            icon: <Download className="h-3.5 w-3.5" />,
            onClick: handleExportExcel,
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
                <p className="text-white/50 text-sm">Total Ventas</p>
                <p className="text-white font-bold text-2xl">{stats.total}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Receipt className="h-6 w-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Ingresos Totales</p>
                <p className="text-white font-bold text-2xl">{formatPrice(stats.totalAmount)}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Ticket Promedio</p>
                <p className="text-white font-bold text-2xl">{formatPrice(stats.averageTicket)}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-amber-500/20 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Completadas</p>
                <p className="text-white font-bold text-2xl">{formatPrice(stats.completedAmount)}</p>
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
                  placeholder="Buscar por ID o mesero..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-gray-900/50 border-white/10 text-white placeholder:text-white/40"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[160px] bg-gray-900/50 border-white/10 text-white">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="COMPLETED">Completados</SelectItem>
                  <SelectItem value="PENDING">Pendientes</SelectItem>
                  <SelectItem value="CANCELLED">Cancelados</SelectItem>
                </SelectContent>
              </Select>
              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                <SelectTrigger className="w-[160px] bg-gray-900/50 border-white/10 text-white">
                  <SelectValue placeholder="Pago" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="CASH">Efectivo</SelectItem>
                  <SelectItem value="CARD">Tarjeta</SelectItem>
                  <SelectItem value="QR">QR</SelectItem>
                  <SelectItem value="TRANSFER">Transferencia</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="sm" className="border-white/20 text-white/70 hover:text-white">
              <Calendar className="h-4 w-4 mr-2" />
              Este Mes
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sales Table */}
      <Card className="bg-gray-800/50 border-white/10">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="text-white/60 pl-[15px]">ID Venta</TableHead>
                <TableHead
                  className="text-white/60 cursor-pointer hover:text-white transition-colors select-none"
                  onClick={() => handleSort('createdAt')}
                >
                  <div className="flex items-center gap-2">
                    Fecha/Hora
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
                <TableHead className="text-white/60">Mesa/Mesero</TableHead>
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
                <TableHead className="text-white/60">Pago</TableHead>
                <TableHead className="text-white/60">Estado</TableHead>
                <TableHead className="text-white/60 text-right pr-[15px]">Acciones</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedSales.map((sale, index) => {
                const PaymentIcon = paymentMethodIcons[sale.paymentMethod as keyof typeof paymentMethodIcons]
                const StatusIcon = statusIcons[sale.status as keyof typeof statusIcons]
                return (
                  <motion.tr
                    key={sale.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="border-white/10 hover:bg-white/5 transition-colors"
                  >
                    <TableCell>
                      <span className="font-mono text-sm text-white">#{sale.id.slice(0, 8)}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-white/70 text-sm">{formatDate(sale.createdAt)}</span>
                    </TableCell>
                    <TableCell>
                      <div>
                        {sale.tableNumber && (
                          <p className="text-white text-sm">Mesa {sale.tableNumber}</p>
                        )}
                        {sale.waiterName && (
                          <p className="text-white/50 text-xs">{sale.waiterName}</p>
                        )}
                        {!sale.tableNumber && !sale.waiterName && (
                          <p className="text-white/50 text-xs">-</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-white/70 text-sm">{sale.items?.length || 0} productos</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-white font-bold">{formatPrice(sale.total)}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-white/20">
                        <PaymentIcon className="h-3 w-3 mr-1 text-white/60" />
                        <span className="text-white/70 text-xs">
                          {paymentMethodLabels[sale.paymentMethod as keyof typeof paymentMethodLabels]}
                        </span>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[sale.status as keyof typeof statusColors]}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {statusLabels[sale.status as keyof typeof statusLabels]}
                      </Badge>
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
                            setSelectedSale(sale)
                            setViewDialogOpen(true)
                          }}>
                            <Eye className="h-4 w-4 mr-2" />
                            Ver Detalles
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            window.open(`/api/sales/${sale.id}/ticket`, '_blank')
                          }}>
                            <Printer className="h-4 w-4 mr-2" />
                            Imprimir Ticket
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {sale.status !== 'COMPLETED' && (
                            <DropdownMenuItem onClick={() => handleUpdateStatus(sale.id, 'COMPLETED')}>
                              <CheckCircle className="h-4 w-4 mr-2 text-green-400" />
                              Marcar Completado
                            </DropdownMenuItem>
                          )}
                          {sale.status !== 'CANCELLED' && (
                            <DropdownMenuItem onClick={() => handleUpdateStatus(sale.id, 'CANCELLED')}>
                              <XCircle className="h-4 w-4 mr-2 text-red-400" />
                              Cancelar Venta
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => {
                              setSaleToDelete(sale)
                              setDeleteDialogOpen(true)
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </motion.tr>
                )
              })}
            </TableBody>
          </Table>

          {filteredSales.length === 0 && (
            <div className="py-12 text-center">
              <Receipt className="h-12 w-12 mx-auto text-white/20 mb-4" />
              <p className="text-white/60">No se encontraron ventas</p>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-4 border-t border-white/10">
              <p className="text-sm text-white/60">
                Mostrando {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} de {totalItems} ventas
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

      {/* View Details Dialog - con validación de seguridad */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="bg-gray-800 border-white/20 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalles de la Venta</DialogTitle>
            <DialogDescription className="text-white/60">
              Información completa de la transacción
            </DialogDescription>
          </DialogHeader>
          {selectedSale && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-900/50 rounded-lg">
                <div>
                  <p className="text-white/50 text-sm">ID Venta</p>
                  <p className="text-white font-mono">#{selectedSale.id}</p>
                </div>
                <div>
                  <p className="text-white/50 text-sm">Fecha/Hora</p>
                  <p className="text-white">{formatDate(selectedSale.createdAt)}</p>
                </div>
                {selectedSale.tableNumber && (
                  <div>
                    <p className="text-white/50 text-sm">Mesa</p>
                    <p className="text-white">Mesa {selectedSale.tableNumber}</p>
                  </div>
                )}
                {selectedSale.waiterName && (
                  <div>
                    <p className="text-white/50 text-sm">Mesero</p>
                    <p className="text-white">{selectedSale.waiterName}</p>
                  </div>
                )}
                <div>
                  <p className="text-white/50 text-sm">Método de Pago</p>
                  <p className="text-white">{paymentMethodLabels[selectedSale.paymentMethod as keyof typeof paymentMethodLabels]}</p>
                </div>
                <div>
                  <p className="text-white/50 text-sm">Estado</p>
                  <Badge className={statusColors[selectedSale.status as keyof typeof statusColors]}>
                    {statusLabels[selectedSale.status as keyof typeof statusLabels]}
                  </Badge>
                </div>
              </div>

              <div>
                <h3 className="text-white font-medium mb-3">Productos</h3>
                <div className="space-y-2">
                  {selectedSale.items && selectedSale.items.length > 0 ? (
                    selectedSale.items.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center p-3 bg-gray-900/50 rounded-lg">
                        <div>
                          <p className="text-white">{item.product?.name || 'Producto'}</p>
                          <p className="text-white/50 text-sm">Cantidad: {item.quantity} x {formatPrice(item.price)}</p>
                        </div>
                        <p className="text-white font-medium">{formatPrice(item.subtotal)}</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-white/50">
                      No hay productos en esta venta
                    </div>
                  )}
                </div>
              </div>

              {selectedSale.notes && (
                <div className="p-3 bg-gray-900/50 rounded-lg">
                  <p className="text-white/50 text-sm mb-1">Notas</p>
                  <p className="text-white">{selectedSale.notes}</p>
                </div>
              )}

              <div className="pt-4 border-t border-white/10">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">Subtotal</span>
                    <span className="text-white">{formatPrice(selectedSale.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">IVA (21%)</span>
                    <span className="text-white">{formatPrice(selectedSale.tax)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <p className="text-white font-bold">Total</p>
                    <p className="text-2xl font-bold text-amber-400">{formatPrice(selectedSale.total)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setViewDialogOpen(false)} className="bg-gray-700 hover:bg-gray-600">
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="bg-gray-800 border-white/20 text-white">
          <DialogHeader>
            <DialogTitle>¿Eliminar venta?</DialogTitle>
            <DialogDescription className="text-white/60">
              Esta acción no se puede deshacer. La venta será eliminada permanentemente y el stock será restaurado.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="border-white/20">
              Cancelar
            </Button>
            <Button onClick={handleDelete} className="bg-red-500 hover:bg-red-600">
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
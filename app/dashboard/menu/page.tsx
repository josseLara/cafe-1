'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  MoreVertical,
  Calendar,
  Copy,
  Eye,
  CalendarDays,
  Loader2,
  RefreshCw,
  CheckCircle,
  XCircle,
  CalendarRange,
  Infinity,
  Clock,
  ChevronLeft,
  ChevronRight,
  Soup,
  Ham,
  IceCream,
  GlassWater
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Calendar as CalendarComponent } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { toast } from 'sonner'
import { dailyMenuService, DailyMenu } from '@/lib/api/api-menu'
import { PageHeader } from '@/components/dashboard/PageHeader'
import Loading from '@/components/dashboard/Loading'

// Días de la semana
const daysOfWeek = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

// Items por página
const ITEMS_PER_PAGE = 10

export default function MenuListPage() {
  const router = useRouter()
  const [menus, setMenus] = useState<DailyMenu[]>([])
  const [loading, setLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [menuToDelete, setMenuToDelete] = useState<DailyMenu | null>(null)
  const [copyDialogOpen, setCopyDialogOpen] = useState(false)
  const [menuToCopy, setMenuToCopy] = useState<DailyMenu | null>(null)
  const [copyDate, setCopyDate] = useState<Date>(new Date())
  const [dateRangeFilter, setDateRangeFilter] = useState<{ from?: Date; to?: Date }>({})

  // Paginación
  const [currentPage, setCurrentPage] = useState(1)

  const loadMenus = useCallback(async () => {
    try {
      setLoading(true)
      const params: any = {}
      if (statusFilter !== 'all') params.isActive = statusFilter === 'active'
      if (dateRangeFilter.from) params.startDate = format(dateRangeFilter.from, 'yyyy-MM-dd')
      if (dateRangeFilter.to) params.endDate = format(dateRangeFilter.to, 'yyyy-MM-dd')

      const response = await dailyMenuService.getAll(params)
      setMenus(response.menus || [])
      setCurrentPage(1) // Resetear a primera página al cargar nuevos datos
    } catch (error) {
      console.error('Error loading menus:', error)
      toast.error('Error al cargar los menús')
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [statusFilter, dateRangeFilter])

  useEffect(() => {
    loadMenus()
  }, [loadMenus])

  const handleManualRefresh = async () => {
    setIsRefreshing(true)
    await loadMenus()
    toast.success('Menús actualizados')
  }

  // Filtrar menús por búsqueda
  const filteredMenus = menus.filter(menu =>
    menu.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (menu.description && menu.description.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  // Paginación
  const totalPages = Math.ceil(filteredMenus.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const paginatedMenus = filteredMenus.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  const handleDelete = async () => {
    if (menuToDelete) {
      try {
        await dailyMenuService.delete(menuToDelete.id)
        toast.success('Menú eliminado correctamente')
        setDeleteDialogOpen(false)
        setMenuToDelete(null)
        loadMenus()
      } catch (error) {
        toast.error('Error al eliminar el menú')
      }
    }
  }

  const handleToggleActive = async (menu: DailyMenu) => {
    try {
      await dailyMenuService.toggleActive(menu.id, !menu.isActive)
      toast.success(menu.isActive ? 'Menú desactivado' : 'Menú activado')
      loadMenus()
    } catch (error) {
      toast.error('Error al cambiar el estado')
    }
  }

  const handleCopy = async () => {
    if (menuToCopy && copyDate) {
      try {
        await dailyMenuService.copy(menuToCopy.id, format(copyDate, 'yyyy-MM-dd'))
        toast.success(`Menú copiado a ${format(copyDate, 'dd/MM/yyyy')}`)
        setCopyDialogOpen(false)
        setMenuToCopy(null)
        loadMenus()
      } catch (error) {
        toast.error('Error al copiar el menú')
      }
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(price)
  }

  // Formatear disponibilidad para mostrar
  const formatAvailability = (menu: DailyMenu) => {
    if (menu.alwaysAvailable) {
      return {
        text: 'Siempre disponible',
        icon: <Infinity className="h-3 w-3" />,
        color: 'text-purple-400'
      }
    }

    if (menu.selectionMode === 'specific' && menu.selectedDates?.length > 0) {
      const dates = menu.selectedDates.map(d => format(new Date(d), 'dd/MM')).join(', ')
      return {
        text: `${menu.selectedDates.length} fechas`,
        detail: dates,
        icon: <Calendar className="h-3 w-3" />,
        color: 'text-blue-400'
      }
    }

    if (menu.selectionMode === 'weekly' && menu.selectedWeekDays?.length > 0) {
      const days = menu.selectedWeekDays.map(d => daysOfWeek[d]).join(', ')
      return {
        text: `${menu.selectedWeekDays.length} días/semana`,
        detail: days,
        icon: <Clock className="h-3 w-3" />,
        color: 'text-green-400'
      }
    }

    return {
      text: 'Sin disponibilidad',
      icon: <XCircle className="h-3 w-3" />,
      color: 'text-gray-400'
    }
  }

  if (loading && menus.length === 0) {
    return <Loading />
  }

  return (
    <div className="p-6">
      <PageHeader
        title="Menús del Día"
        highlightedWord="del Día"
        description="Gestiona todos los menús creados para diferentes fechas"
        actions={[
          {
            label: isRefreshing ? "Actualizando..." : "Actualizar",
            icon: <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />,
            onClick: handleManualRefresh,
            disabled: isRefreshing,
            variant: 'outline'
          },
          {
            label: "Nuevo Menú",
            icon: <Plus className="h-3.5 w-3.5" />,
            onClick: () => router.push('/dashboard/menu/create'),
            variant: 'default'
          }
        ]}
      />

      {/* Filters */}
      <Card className="bg-gray-800/50 border-white/10 mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40" />
                <Input
                  placeholder="Buscar menús..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-gray-900/50 border-white/10 text-white placeholder:text-white/40"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px] bg-gray-900/50 border-white/10 text-white">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="active">Activos</SelectItem>
                  <SelectItem value="inactive">Inactivos</SelectItem>
                </SelectContent>
              </Select>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="border-white/20 text-white/70 hover:text-white">
                    <CalendarRange className="h-4 w-4 mr-2" />
                    {dateRangeFilter.from ? (
                      dateRangeFilter.to ? (
                        `${format(dateRangeFilter.from, 'dd/MM')} - ${format(dateRangeFilter.to, 'dd/MM')}`
                      ) : (
                        format(dateRangeFilter.from, 'dd/MM/yyyy')
                      )
                    ) : (
                      'Filtrar por fecha'
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-gray-800 border-white/10">
                  <CalendarComponent
                    mode="range"
                    selected={{ from: dateRangeFilter.from, to: dateRangeFilter.to }}
                    onSelect={(range) => {
                      setDateRangeFilter({ from: range?.from, to: range?.to })
                    }}
                    locale={es}
                    className="rounded-md border-white/10"
                  />
                  <div className="p-3 border-t border-white/10 flex justify-between">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDateRangeFilter({})}
                      className="text-white/60"
                    >
                      Limpiar
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Menus Table */}
      <Card className="bg-gray-800/50 border-white/10">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="text-white/60">Nombre</TableHead>
                <TableHead className="text-white/60">Disponibilidad</TableHead>
                <TableHead className="text-white/60">Precios</TableHead>
                <TableHead className="text-white/60">Platos</TableHead>
                <TableHead className="text-white/60">Estado</TableHead>
                <TableHead className="text-white/60 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedMenus.map((menu, index) => {
                const availability = formatAvailability(menu)
                return (
                  <motion.tr
                    key={menu.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="border-white/10 hover:bg-white/5 transition-colors"
                  >
                    <TableCell>
                      <div>
                        <p className="text-white font-medium">{menu.name}</p>
                        {menu.description && (
                          <p className="text-white/50 text-xs truncate max-w-[200px]">{menu.description}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className={`flex items-center gap-1 text-xs ${availability.color}`}>
                          {availability.icon}
                          <span>{availability.text}</span>
                        </div>
                        {availability.detail && (
                          <p className="text-white/40 text-xs truncate max-w-[150px]" title={availability.detail}>
                            {availability.detail}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="text-white/70 text-xs">Completo: <span className="text-amber-400 font-medium">{formatPrice(menu.fullMenuPrice)}</span></p>
                        <p className="text-white/70 text-xs">Medio: <span className="text-amber-400 font-medium">{formatPrice(menu.halfMenuPrice)}</span></p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="outline" className="text-[10px] border-white/20 px-1.5">
                          <Soup className="h-4 w-4" /> {menu.starters?.length || 0}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] border-white/20 px-1.5">
                          <Ham className="h-4 w-4" /> {menu.mains?.length || 0}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] border-white/20 px-1.5">
                          <IceCream className="h-4 w-4" /> {menu.desserts?.length || 0}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] border-white/20 px-1.5">
                          <GlassWater className="h-4 w-4" /> {menu.drinks?.length || 0}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleActive(menu)}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${menu.isActive ? 'bg-green-500' : 'bg-gray-600'
                            }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${menu.isActive ? 'translate-x-4' : 'translate-x-1'
                              }`}
                          />
                        </button>
                        <span className={`text-xs ${menu.isActive ? 'text-green-400' : 'text-white/40'}`}>
                          {menu.isActive ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>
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
                          <DropdownMenuItem onClick={() => router.push(`/dashboard/menu/${menu.id}`)}>
                            <Eye className="h-4 w-4 mr-2" />
                            Ver Detalles
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => router.push(`/dashboard/menu/${menu.id}/edit`)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            setMenuToCopy(menu)
                            setCopyDate(new Date())
                            setCopyDialogOpen(true)
                          }}>
                            <Copy className="h-4 w-4 mr-2" />
                            Copiar a otra fecha
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => {
                              setMenuToDelete(menu)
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

          {filteredMenus.length === 0 && (
            <div className="py-12 text-center">
              <CalendarDays className="h-12 w-12 mx-auto text-white/20 mb-4" />
              <p className="text-white/60">No se encontraron menús</p>
              <Button
                variant="link"
                onClick={() => {
                  setSearchQuery('')
                  setStatusFilter('all')
                  setDateRangeFilter({})
                }}
                className="text-amber-400"
              >
                Limpiar filtros
              </Button>
            </div>
          )}

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-4 border-t border-white/10">
              <p className="text-sm text-white/60">
                Mostrando {startIndex + 1} - {Math.min(startIndex + ITEMS_PER_PAGE, filteredMenus.length)} de {filteredMenus.length} menús
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="border-white/20 text-white/70 hover:text-white"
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
                  className="border-white/20 text-white/70 hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="bg-gray-800 border-white/20 text-white">
          <DialogHeader>
            <DialogTitle>¿Eliminar menú?</DialogTitle>
            <DialogDescription className="text-white/60">
              Esta acción no se puede deshacer. El menú será eliminado permanentemente.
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

      {/* Copy Dialog */}
      <Dialog open={copyDialogOpen} onOpenChange={setCopyDialogOpen}>
        <DialogContent className="bg-gray-800 border-white/20 text-white">
          <DialogHeader>
            <DialogTitle>Copiar menú a otra fecha</DialogTitle>
            <DialogDescription className="text-white/60">
              Selecciona la fecha a la que quieres copiar el menú "{menuToCopy?.name}"
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <CalendarComponent
              mode="single"
              selected={copyDate}
              onSelect={(date) => date && setCopyDate(date)}
              className="rounded-md border-white/10 mx-auto"
              locale={es}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCopyDialogOpen(false)} className="border-white/20">
              Cancelar
            </Button>
            <Button onClick={handleCopy} className="bg-amber-500 hover:bg-amber-600">
              <Copy className="h-4 w-4 mr-2" />
              Copiar Menú
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

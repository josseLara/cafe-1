'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  MoreVertical,
  MapPin,
  Phone,
  Clock,
  Wifi,
  Car,
  Dog,
  Music,
  Baby,
  Waves,
  X,
  Navigation,
  RefreshCw,
  Wifi as WifiIcon,
  WifiOff,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight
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
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useSocket } from '@/hooks/useSocket'
import { toast } from 'sonner'
import { PageHeader } from '@/components/dashboard/PageHeader'
import Loading from '@/components/dashboard/Loading'
import { Branch, branchesService } from '@/lib/api/api-branches'

const featureOptions = [
  { value: 'WiFi Gratis', icon: Wifi },
  { value: 'Estacionamiento', icon: Car },
  { value: 'Pet Friendly', icon: Dog },
  { value: 'Shows en Vivo', icon: Music },
  { value: 'Área Infantil', icon: Baby },
  { value: 'Terraza', icon: Waves },
]

export default function BranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([])
  const [loading, setLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [branchToDelete, setBranchToDelete] = useState<Branch | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null)
  
  // Paginación y ordenamiento
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [sortBy, setSortBy] = useState<string>('order')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const itemsPerPage = 10
  
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    hours: '',
    lat: '',
    lng: '',
    features: [] as string[],
    order: 0,
    isActive: true
  })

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

  const loadBranches = useCallback(async () => {
    try {
      setLoading(true)
      const result = await branchesService.getAll({ 
        isActive: 'all',
        page: currentPage,
        limit: itemsPerPage,
        sortBy,
        sortOrder,
        search: searchQuery || undefined
      })
      setBranches(result.branches || [])
      setTotalPages(result.pagination?.totalPages || 1)
      setTotalItems(result.pagination?.total || 0)
    } catch (error) {
      console.error('Error al cargar sucursales:', error)
      toast.error('Error al cargar las sucursales')
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [currentPage, sortBy, sortOrder, searchQuery])

  // Carga inicial
  useEffect(() => {
    loadBranches()
  }, [loadBranches])

  // Suscribirse a eventos de WebSocket
  useEffect(() => {
    if (!subscribe) return

    const handleNew = (data: any) => {
      console.log('📦 Nueva sucursal recibida:', data)
      toast.info(`Nueva sucursal: ${data.branch.name}`, { duration: 3000 })
      loadBranches()
    }

    const handleUpdate = (data: any) => {
      console.log('🔄 Sucursal actualizada:', data)
      loadBranches()
    }

    const handleDelete = (data: any) => {
      console.log('🗑️ Sucursal eliminada:', data)
      loadBranches()
    }

    const unsubscribeNew = subscribe(events.NEW_BRANCH, handleNew)
    const unsubscribeUpdate = subscribe(events.UPDATE_BRANCH, handleUpdate)
    const unsubscribeDelete = subscribe(events.DELETE_BRANCH, handleDelete)

    return () => {
      unsubscribeNew()
      unsubscribeUpdate()
      unsubscribeDelete()
    }
  }, [subscribe, events, loadBranches])

  const handleManualRefresh = async () => {
    setIsRefreshing(true)
    await loadBranches()
    toast.success('Sucursales actualizadas')
  }

  const handleDelete = async () => {
    if (branchToDelete) {
      try {
        await branchesService.delete(branchToDelete.id)
        toast.success('Sucursal eliminada correctamente')
        setDeleteDialogOpen(false)
        setBranchToDelete(null)
        loadBranches()
      } catch (error) {
        toast.error('Error al eliminar la sucursal')
      }
    }
  }

  const handleEdit = (branch: Branch) => {
    setSelectedBranch(branch)
    setFormData({
      name: branch.name,
      address: branch.address,
      phone: branch.phone,
      hours: branch.hours,
      lat: branch.lat.toString(),
      lng: branch.lng.toString(),
      features: branch.features,
      order: branch.order,
      isActive: branch.isActive
    })
    setEditDialogOpen(true)
  }

  const handleSaveEdit = async () => {
    if (selectedBranch) {
      try {
        await branchesService.update(selectedBranch.id, {
          name: formData.name,
          address: formData.address,
          phone: formData.phone,
          hours: formData.hours,
          lat: parseFloat(formData.lat),
          lng: parseFloat(formData.lng),
          features: formData.features,
          order: formData.order,
          isActive: formData.isActive
        })
        toast.success('Sucursal actualizada correctamente')
        setEditDialogOpen(false)
        setSelectedBranch(null)
        resetForm()
        loadBranches()
      } catch (error) {
        toast.error('Error al actualizar la sucursal')
      }
    }
  }

  const handleCreate = async () => {
    try {
      await branchesService.create({
        name: formData.name,
        address: formData.address,
        phone: formData.phone,
        hours: formData.hours,
        lat: parseFloat(formData.lat),
        lng: parseFloat(formData.lng),
        features: formData.features,
        order: formData.order
      })
      toast.success('Sucursal creada correctamente')
      setCreateDialogOpen(false)
      resetForm()
      loadBranches()
    } catch (error) {
      toast.error('Error al crear la sucursal')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      phone: '',
      hours: '',
      lat: '',
      lng: '',
      features: [],
      order: 0,
      isActive: true
    })
  }

  const toggleFeature = (feature: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }))
  }

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Tu navegador no soporta geolocalización')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          lat: position.coords.latitude.toString(),
          lng: position.coords.longitude.toString()
        }))
        toast.success('Ubicación obtenida correctamente')
      },
      (error) => {
        toast.error('No se pudo obtener tu ubicación')
      }
    )
  }

  if (loading && branches.length === 0) {
    return <Loading />
  }

  return (
    <div className="p-6">
      <PageHeader
        title="Sucursales"
        highlightedWord='les'
        description="Gestiona todas las sucursales de tu negocio"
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
          },
          {
            label: "Nueva Sucursal",
            icon: <Plus className="h-3.5 w-3.5" />,
            onClick: () => setCreateDialogOpen(true),
            variant: 'default'
          }
        ]}
      />

      {/* Filters */}
      <Card className="bg-gray-800/50 border-white/10 mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40" />
              <Input
                placeholder="Buscar sucursales..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-gray-900/50 border-white/10 text-white placeholder:text-white/40"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Branches Table */}
      <Card className="bg-gray-800/50 border-white/10">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead 
                  className="text-white/60 cursor-pointer hover:text-white transition-colors select-none pl-[15px]"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center gap-2">
                    Nombre
                    {sortBy === 'name' ? (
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
                  onClick={() => handleSort('address')}
                >
                  <div className="flex items-center gap-2">
                    Dirección
                    {sortBy === 'address' ? (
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
                  onClick={() => handleSort('phone')}
                >
                  <div className="flex items-center gap-2">
                    Teléfono
                    {sortBy === 'phone' ? (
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
                <TableHead className="text-white/60">Horario</TableHead>
                <TableHead className="text-white/60">Características</TableHead>
                <TableHead 
                  className="text-white/60 cursor-pointer hover:text-white transition-colors select-none"
                  onClick={() => handleSort('isActive')}
                >
                  <div className="flex items-center gap-2">
                    Estado
                    {sortBy === 'isActive' ? (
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
              {branches.map((branch, index) => (
                <motion.tr
                  key={branch.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="border-white/10 hover:bg-white/5 transition-colors"
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-amber-500/20 flex items-center justify-center">
                        <MapPin className="h-4 w-4 text-amber-400" />
                      </div>
                      <span className="font-medium text-white">{branch.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-white/70 text-sm">{branch.address}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-white/70">
                      <Phone className="h-3 w-3" />
                      <span>{branch.phone}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-white/70">
                      <Clock className="h-3 w-3" />
                      <span>{branch.hours}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {branch.features.slice(0, 2).map((feature: any) => (
                        <Badge key={feature} variant="outline" className="text-xs border-white/20">
                          {feature}
                        </Badge>
                      ))}
                      {branch.features.length > 2 && (
                        <Badge variant="outline" className="text-xs border-white/20">
                          +{branch.features.length - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={branch.isActive ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}>
                      {branch.isActive ? 'Activa' : 'Inactiva'}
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
                        <DropdownMenuItem onClick={() => handleEdit(branch)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => {
                            setBranchToDelete(branch)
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
              ))}
            </TableBody>
          </Table>

          {branches.length === 0 && (
            <div className="py-12 text-center">
              <MapPin className="h-12 w-12 mx-auto text-white/20 mb-4" />
              <p className="text-white/60">No se encontraron sucursales</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-4 border-t border-white/10">
              <p className="text-sm text-white/60">
                Mostrando {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} de {totalItems} sucursales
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

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="bg-gray-800 border-white/20 text-white">
          <DialogHeader>
            <DialogTitle>¿Eliminar sucursal?</DialogTitle>
            <DialogDescription className="text-white/60">
              Esta acción no se puede deshacer. La sucursal será eliminada permanentemente.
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

      {/* Edit/Create Dialog */}
      <Dialog open={editDialogOpen || createDialogOpen} onOpenChange={(open) => {
        if (!open) {
          setEditDialogOpen(false)
          setCreateDialogOpen(false)
          resetForm()
        }
      }}>
        <DialogContent className="bg-gray-800 border-white/20 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editDialogOpen ? 'Editar Sucursal' : 'Nueva Sucursal'}</DialogTitle>
            <DialogDescription className="text-white/60">
              {editDialogOpen ? 'Modifica la información de la sucursal' : 'Completa el formulario para agregar una nueva sucursal'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Nombre de la sucursal *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
                placeholder="Ej: Reba Café Palermo"
              />
            </div>
            <div>
              <Label htmlFor="address">Dirección *</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
                placeholder="Ej: Av. Corrientes 1234"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Teléfono *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="mt-1 bg-gray-900/50 border-white/10 text-white"
                  placeholder="Ej: 11 1234-5678"
                />
              </div>
              <div>
                <Label htmlFor="hours">Horario *</Label>
                <Input
                  id="hours"
                  value={formData.hours}
                  onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                  className="mt-1 bg-gray-900/50 border-white/10 text-white"
                  placeholder="Ej: Lun-Dom 8:00-20:00"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="lat">Latitud *</Label>
                <div className="flex gap-2">
                  <Input
                    id="lat"
                    type="number"
                    step="any"
                    value={formData.lat}
                    onChange={(e) => setFormData({ ...formData, lat: e.target.value })}
                    className="mt-1 bg-gray-900/50 border-white/10 text-white"
                    placeholder="-34.6037"
                  />
                  <Button type="button" variant="outline" className="mt-1" onClick={getCurrentLocation}>
                    <Navigation className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div>
                <Label htmlFor="lng">Longitud *</Label>
                <Input
                  id="lng"
                  type="number"
                  step="any"
                  value={formData.lng}
                  onChange={(e) => setFormData({ ...formData, lng: e.target.value })}
                  className="mt-1 bg-gray-900/50 border-white/10 text-white"
                  placeholder="-58.3816"
                />
              </div>
            </div>
            <div>
              <Label>Características</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {featureOptions.map((feature) => {
                  const Icon = feature.icon
                  const isSelected = formData.features.includes(feature.value)
                  return (
                    <Button
                      key={feature.value}
                      type="button"
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleFeature(feature.value)}
                      className={isSelected ? "bg-amber-500 hover:bg-amber-600" : "border-white/20 text-white/70"}
                    >
                      <Icon className="h-3 w-3 mr-1" />
                      {feature.value}
                    </Button>
                  )
                })}
              </div>
            </div>
            {editDialogOpen && (
              <div className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg">
                <div>
                  <p className="text-white font-medium">Sucursal activa</p>
                  <p className="text-white/50 text-sm">Mostrar en el mapa y en la lista</p>
                </div>
                <Switch
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setEditDialogOpen(false)
              setCreateDialogOpen(false)
              resetForm()
            }} className="border-white/20">
              Cancelar
            </Button>
            <Button onClick={editDialogOpen ? handleSaveEdit : handleCreate} className="bg-amber-500 hover:bg-amber-600 text-gray-900">
              {editDialogOpen ? 'Guardar Cambios' : 'Crear Sucursal'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Plus,
  Edit,
  Trash2,
  GripVertical,
  RefreshCw,
  Table as TableIcon,
  Coffee,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Table, tablesService } from '@/lib/api/api-tables'
import { toast } from 'sonner'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Loading from '@/components/dashboard/Loading'

// Componente de mesa sortable - usando div en lugar de tr
const SortableTableRow = ({ table, index, onEdit, onDelete }: {
  table: Table;
  index: number;
  onEdit: (table: Table) => void;
  onDelete: (table: Table) => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: table.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const statusColors = {
    AVAILABLE: 'bg-green-500/20 text-green-400',
    OCCUPIED: 'bg-red-500/20 text-red-400',
    RESERVED: 'bg-yellow-500/20 text-yellow-400'
  }

  const statusLabels = {
    AVAILABLE: 'Disponible',
    OCCUPIED: 'Ocupada',
    RESERVED: 'Reservada'
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="flex items-center border-b border-white/10 hover:bg-white/5 transition-colors"
    >
      {/* Celda - arrastre */}
      <div className="w-12 px-4 py-3">
        <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing inline-block">
          <GripVertical className="h-4 w-4 text-white/40 hover:text-white/70" />
        </div>
      </div>

      {/* Celda - Mesa */}
      <div className="flex-1 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-amber-500/20 flex items-center justify-center">
            <TableIcon className="h-4 w-4 text-amber-400" />
          </div>
          <div>
            <p className="font-medium text-white">{table.name}</p>
            <p className="text-xs text-white/50">N° {table.number}</p>
          </div>
        </div>
      </div>

      {/* Celda - Estado */}
      <div className="w-32 px-4 py-3">
        <Badge className={statusColors[table.status]}>
          {statusLabels[table.status]}
        </Badge>
      </div>

      {/* Celda - Total */}
      <div className="w-24 px-4 py-3">
        <span className="text-white/70 text-sm">{table.totalAmount > 0 ? `$${table.totalAmount}` : '-'}</span>
      </div>

      {/* Celda - Cliente */}
      <div className="w-32 px-4 py-3">
        <span className="text-white/70 text-sm">{table.customerName || '-'}</span>
      </div>

      {/* Celda - Acciones */}
      <div className="w-24 px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(table)}
            className="text-white/60 hover:text-white"
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(table)}
            className="text-white/60 hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  )
}

export default function TablesAdminPage() {
  const [tables, setTables] = useState<Table[]>([])
  const [loading, setLoading] = useState(true)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)
  const [formData, setFormData] = useState({
    number: '',
    name: '',
  })
  const [editFormData, setEditFormData] = useState({
    number: '',
    name: '',
  })

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  useEffect(() => {
    loadTables()
  }, [])

  const loadTables = async () => {
    try {
      setLoading(true)
      const data = await tablesService.getAll()
      if (!data || !data.tables) throw new Error('Respuesta inválida del servidor')
      setTables(data.tables || [])
    } catch (error) {
      console.error('Error al cargar mesas:', error)
      toast.error('Error al cargar las mesas')
    } finally {
      setLoading(false)
    }
  }

  const initializeTables = async () => {
    try {
      await tablesService.initialize()
      toast.success('Mesas inicializadas correctamente')
      loadTables()
    } catch (error) {
      toast.error('Error al inicializar mesas')
    }
  }

  const handleCreate = async () => {
    if (!formData.number || !formData.name) {
      toast.error('Por favor completa todos los campos')
      return
    }

    try {
      const { table } = await tablesService.create({
        number: parseInt(formData.number),
        name: formData.name,
      })

      toast.success(`Mesa ${table.name} creada correctamente`)
      loadTables()
      setCreateDialogOpen(false)
      setFormData({ number: '', name: '' })
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  const handleEdit = async () => {
    if (!selectedTable) return
    if (!editFormData.number || !editFormData.name) {
      toast.error('Por favor completa todos los campos')
      return
    }

    try {
      const { table } = await tablesService.update(selectedTable.id, {
        number: parseInt(editFormData.number),
        name: editFormData.name,
      })

      toast.success(`Mesa ${table.name} actualizada correctamente`)
      loadTables()
      setEditDialogOpen(false)
      setSelectedTable(null)
      setEditFormData({ number: '', name: '' })
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  const handleDelete = async (table: Table) => {
    if (table.orders && table.orders.length > 0) {
      toast.error('No se puede eliminar una mesa con pedidos activos')
      return
    }

    try {
      await tablesService.delete(table.id)
      toast.success(`Mesa ${table.name} eliminada correctamente`)
      loadTables()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event

    if (active.id !== over?.id) {
      const oldIndex = tables.findIndex((t) => t.id === active.id)
      const newIndex = tables.findIndex((t) => t.id === over?.id)

      const newTables = arrayMove(tables, oldIndex, newIndex)

      // Actualizar números de mesa según el nuevo orden
      const updatedTables = newTables.map((table, idx) => ({
        ...table,
        number: idx + 1,
        name: `Mesa ${idx + 1}`
      }))

      setTables(updatedTables)

      // Guardar el nuevo orden en el servidor
      try {
        const response = await fetch('/api/tables', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tables: updatedTables.map(t => ({ id: t.id, number: t.number }))
          }),
        })

        if (!response.ok) {
          throw new Error('Error al guardar el orden')
        }
        toast.success('Orden de mesas actualizado')
      } catch (error) {
        toast.error('Error al guardar el orden')
        loadTables() // Recargar para revertir cambios locales
      }
    }
  }

  const openEditDialog = (table: Table) => {
    setSelectedTable(table)
    setEditFormData({
      number: table.number.toString(),
      name: table.name,
    })
    setEditDialogOpen(true)
  }

  if (loading) {
    return (
     <Loading />
    )
  }

  return (
    <div className="p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Administrar Mesas</h1>
          <p className="text-white/70 text-sm mt-1">
            Gestiona la distribución y orden de las mesas del local
          </p>
        </div>
        <div className="flex gap-2">
          {tables.length === 0 && (
            <Button
              onClick={initializeTables}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Inicializar por Defecto
            </Button>
          )}
          <Button
            onClick={() => setCreateDialogOpen(true)}
            className="bg-amber-500 hover:bg-amber-600 text-gray-900"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nueva Mesa
          </Button>
        </div>
      </div>

      <Card className="bg-gray-800/50 border-white/10 pt-5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white">Lista de Mesas</CardTitle>
            <p className="text-white/40 text-xs">
              {tables.length} mesas • Arrastra para reordenar
            </p>
          </div>
        </CardHeader>
        <CardContent>
          {tables.length === 0 ? (
            <div className="text-center py-6">
              <Coffee className="h-16 w-16 mx-auto text-white/20 mb-4" />
              <h2 className="text-xl font-bold text-white mb-2">No hay mesas configuradas</h2>
              <p className="text-white/60 mb-6">
                Comienza creando tu primera mesa o usa la inicialización por defecto
              </p>
              <div className="flex gap-3 justify-center">
                <Button
                  onClick={() => setCreateDialogOpen(true)}
                  className="bg-amber-500 hover:bg-amber-600 text-gray-900"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Crear Primera Mesa
                </Button>
                <Button
                  onClick={initializeTables}
                  variant="outline"
                  className="border-white/20 text-white/70 hover:text-white"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Inicializar por Defecto
                </Button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              {/* Header de la tabla - estilo table header */}
              <div className="flex items-center border-b border-white/10 bg-gray-900/30">
                <div className="w-12 px-4 py-3">
                  <span className="text-white/60 text-xs font-medium"></span>
                </div>
                <div className="flex-1 px-4 py-3">
                  <span className="text-white/60 text-xs font-medium">Mesa</span>
                </div>
                <div className="w-32 px-4 py-3">
                  <span className="text-white/60 text-xs font-medium">Estado</span>
                </div>
                <div className="w-24 px-4 py-3">
                  <span className="text-white/60 text-xs font-medium">Total</span>
                </div>
                <div className="w-32 px-4 py-3">
                  <span className="text-white/60 text-xs font-medium">Cliente</span>
                </div>
                <div className="w-24 px-4 py-3 text-right">
                  <span className="text-white/60 text-xs font-medium">Acciones</span>
                </div>
              </div>

              {/* Cuerpo de la tabla con drag and drop */}
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={tables.map(t => t.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div>
                    {tables.map((table, index) => (
                      <SortableTableRow
                        key={table.id}
                        table={table}
                        index={index}
                        onEdit={openEditDialog}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="bg-gray-800 border-white/20 text-white">
          <DialogHeader>
            <DialogTitle>Nueva Mesa</DialogTitle>
            <DialogDescription className="text-white/60">
              Completa los datos para agregar una nueva mesa
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="number">Número de mesa *</Label>
              <Input
                id="number"
                type="number"
                placeholder="Ej: 15"
                value={formData.number}
                onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
              />
            </div>
            <div>
              <Label htmlFor="name">Nombre de la mesa *</Label>
              <Input
                id="name"
                placeholder="Ej: Mesa 15"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)} className="border-white/20">
              Cancelar
            </Button>
            <Button onClick={handleCreate} className="bg-amber-500 hover:bg-amber-600 text-gray-900">
              Crear Mesa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="bg-gray-800 border-white/20 text-white">
          <DialogHeader>
            <DialogTitle>Editar Mesa</DialogTitle>
            <DialogDescription className="text-white/60">
              Modifica los datos de la mesa
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-number">Número de mesa *</Label>
              <Input
                id="edit-number"
                type="number"
                value={editFormData.number}
                onChange={(e) => setEditFormData({ ...editFormData, number: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
              />
            </div>
            <div>
              <Label htmlFor="edit-name">Nombre de la mesa *</Label>
              <Input
                id="edit-name"
                value={editFormData.name}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)} className="border-white/20">
              Cancelar
            </Button>
            <Button onClick={handleEdit} className="bg-amber-500 hover:bg-amber-600 text-gray-900">
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Plus,
  Edit,
  Trash2,
  MoreVertical,
  Mail,
  User as UserIcon,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Users,
  Calendar,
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { useSocket } from '@/hooks/useSocket'
import { PageHeader } from '@/components/dashboard/PageHeader'
import Loading from '@/components/dashboard/Loading'
import { User, usersService } from '@/lib/api/api-users'

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [sortBy, setSortBy] = useState<string>('createdAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [isCreating, setIsCreating] = useState(false)
  const itemsPerPage = 10
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'USER' as 'USER' | 'ADMIN'
  })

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

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true)
      const result = await usersService.getAll({
        search: searchQuery || undefined,
        role: roleFilter,
        page: currentPage,
        limit: itemsPerPage,
        sortBy,
        sortOrder
      })
      setUsers(result.users || [])
      setTotalPages(result.pagination?.totalPages || 1)
      setTotalItems(result.pagination?.total || 0)
    } catch (error) {
      console.error('Error al cargar usuarios:', error)
      toast.error('Error al cargar los usuarios')
    } finally {
      setLoading(false)
    }
  }, [searchQuery, roleFilter, currentPage, sortBy, sortOrder])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const updateUserInState = (updatedUser: User) => {
    setUsers(prevUsers =>
      prevUsers.map(user =>
        user.id === updatedUser.id ? updatedUser : user
      )
    )
  }

  const addUserToState = (newUser: User) => {
    setUsers(prevUsers => {
      const exists = prevUsers.some(user => user.id === newUser.id)
      if (exists) {
        return prevUsers.map(user => user.id === newUser.id ? newUser : user)
      }
      return [newUser, ...prevUsers]
    })
  }

  const removeUserFromState = (userId: string) => {
    setUsers(prevUsers => prevUsers.filter(user => user.id !== userId))
  }

  useEffect(() => {
    if (!subscribe) return

    const handleNewUser = (data: any) => {
      toast.info(`Nuevo usuario: ${data.user.email}`, { duration: 3000 })
      if (data.user) {
        addUserToState(data.user)
        loadUsers()
      }
    }

    const handleUpdateUser = (data: any) => {
      if (data.user) {
        updateUserInState(data.user)
        loadUsers()
      }
    }

    const handleDeleteUser = (data: any) => {
      if (data.userId) {
        removeUserFromState(data.userId)
        loadUsers()
      }
    }

    const unsubscribeNew = subscribe(events.NEW_USER, handleNewUser)
    const unsubscribeUpdate = subscribe(events.UPDATE_USER, handleUpdateUser)
    const unsubscribeDelete = subscribe(events.DELETE_USER, handleDeleteUser)

    return () => {
      unsubscribeNew()
      unsubscribeUpdate()
      unsubscribeDelete()
    }
  }, [subscribe, events, loadUsers])

  const handleDelete = async () => {
    if (userToDelete) {
      try {
        await usersService.delete(userToDelete.id)
        toast.success('Usuario eliminado correctamente')
        removeUserFromState(userToDelete.id)
        setDeleteDialogOpen(false)
        setUserToDelete(null)
        loadUsers()
      } catch (error) {
        toast.error('Error al eliminar el usuario')
      }
    }
  }

  const handleEdit = (user: User) => {
    setSelectedUser(user)
    setFormData({
      name: user.name || '',
      email: user.email,
      password: '',
      confirmPassword: '',
      role: user.role
    })
    setEditDialogOpen(true)
  }

  const handleSaveEdit = async () => {
    if (selectedUser) {
      const originalUser = { ...selectedUser }
      const optimisticUser = {
        ...selectedUser,
        name: formData.name,
        email: formData.email,
        role: formData.role
      }
      updateUserInState(optimisticUser)

      try {
        const updateData: any = {
          name: formData.name,
          email: formData.email,
          role: formData.role
        }

        if (formData.password) {
          if (formData.password !== formData.confirmPassword) {
            toast.error('Las contraseñas no coinciden')
            updateUserInState(originalUser)
            return
          }
          updateData.password = formData.password
        }

        await usersService.update(selectedUser.id, updateData)
        toast.success('Usuario actualizado correctamente')
        setEditDialogOpen(false)
        setSelectedUser(null)
        setFormData({
          name: '',
          email: '',
          password: '',
          confirmPassword: '',
          role: 'USER'
        })
        loadUsers()
      } catch (error) {
        updateUserInState(originalUser)
        toast.error('Error al actualizar el usuario')
      }
    }
  }

  const handleCreate = async () => {
    if (formData.password !== formData.confirmPassword) {
      toast.error('Las contraseñas no coinciden')
      return
    }

    setIsCreating(true)

    try {
      const result = await usersService.create({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      })

      if (result.user) {
        addUserToState(result.user)
        toast.success('Usuario creado correctamente')
        setCreateDialogOpen(false)
        setFormData({
          name: '',
          email: '',
          password: '',
          confirmPassword: '',
          role: 'USER'
        })
        loadUsers()
      }
    } catch (error) {
      toast.error('Error al crear el usuario')
    } finally {
      setIsCreating(false)
    }
  }

  const getInitials = (name: string | null) => {
    if (!name) return '?'
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-AR')
  }

  const stats = {
    total: totalItems,
    admins: users.filter(u => u.role === 'ADMIN').length,
    usersCount: users.filter(u => u.role === 'USER').length
  }

  if (loading && users.length === 0) {
    return <Loading />
  }

  return (
    <div className="p-6">
      <PageHeader
        title="Usuarios"
        highlightedWord='ios'
        description="Gestiona todos los usuarios de la aplicación"
        actions={[
          {
            label: isConnected ? "Tiempo real" : "Reconectando...",
            icon: isConnected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />,
            onClick: () => { },
            disabled: true,
            variant: 'outline'
          },
          {
            label: "Nuevo Usuario",
            icon: <Plus className="h-3.5 w-3.5" />,
            onClick: () => setCreateDialogOpen(true),
            variant: 'default'
          }
        ]}
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Total Usuarios</p>
                <p className="text-white font-bold text-2xl">{stats.total}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Administradores</p>
                <p className="text-white font-bold text-2xl">{stats.admins}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-amber-500/20 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6 text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Usuarios Regulares</p>
                <p className="text-white font-bold text-2xl">{stats.usersCount}</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                <UserIcon className="h-6 w-6 text-green-400" />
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
                  placeholder="Buscar usuarios..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-gray-900/50 border-white/10 text-white placeholder:text-white/40"
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-[180px] bg-gray-900/50 border-white/10 text-white">
                  <SelectValue placeholder="Rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="ADMIN">Administradores</SelectItem>
                  <SelectItem value="USER">Usuarios</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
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
                    Usuario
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
                  onClick={() => handleSort('email')}
                >
                  <div className="flex items-center gap-2">
                    Email
                    {sortBy === 'email' ? (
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
                  onClick={() => handleSort('role')}
                >
                  <div className="flex items-center gap-2">
                    Rol
                    {sortBy === 'role' ? (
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
                    Fecha Registro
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
              {users.map((user, index) => (
                <motion.tr
                  key={user.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="border-white/10 hover:bg-white/5 transition-colors"
                >
                  <TableCell className="pl-[15px]">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-amber-500/20 text-amber-400">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-white">{user.name || 'Sin nombre'}</p>
                        <p className="text-xs text-white/50">ID: {user.id.substring(0, 8)}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-white/70">
                      <Mail className="h-3 w-3" />
                      <span>{user.email}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={user.role === 'ADMIN' ? 'bg-amber-500/20 text-amber-400' : 'bg-blue-500/20 text-blue-400'}>
                      {user.role === 'ADMIN' ? (
                        <>
                          <ShieldCheck className="h-3 w-3 mr-1" />
                          Administrador
                        </>
                      ) : (
                        <>
                          <UserIcon className="h-3 w-3 mr-1" />
                          Usuario
                        </>
                      )}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-white/70">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDate(user.createdAt)}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right pr-[15px]">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-white/60 hover:text-white">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleEdit(user)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => {
                            setUserToDelete(user)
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

          {users.length === 0 && (
            <div className="py-12 text-center">
              <Users className="h-12 w-12 mx-auto text-white/20 mb-4" />
              <p className="text-white/60">No se encontraron usuarios</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-4 border-t border-white/10">
              <p className="text-sm text-white/60">
                Mostrando {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} de {totalItems} usuarios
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
            <DialogTitle>¿Eliminar usuario?</DialogTitle>
            <DialogDescription className="text-white/60">
              Esta acción no se puede deshacer. El usuario será eliminado permanentemente.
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

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="bg-gray-800 border-white/20 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Usuario</DialogTitle>
            <DialogDescription className="text-white/60">
              Modifica la información del usuario
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Nombre completo</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
              />
            </div>
            <div>
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
              />
            </div>
            <div>
              <Label htmlFor="edit-password">Nueva contraseña (dejar vacío para no cambiar)</Label>
              <Input
                id="edit-password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
                placeholder="••••••"
              />
            </div>
            <div>
              <Label htmlFor="edit-confirm">Confirmar contraseña</Label>
              <Input
                id="edit-confirm"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
                placeholder="••••••"
              />
            </div>
            <div>
              <Label htmlFor="edit-role">Rol</Label>
              <Select value={formData.role} onValueChange={(value: any) => setFormData({ ...formData, role: value })}>
                <SelectTrigger className="mt-1 bg-gray-900/50 border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">Usuario</SelectItem>
                  <SelectItem value="ADMIN">Administrador</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)} className="border-white/20">
              Cancelar
            </Button>
            <Button onClick={handleSaveEdit} className="bg-amber-500 hover:bg-amber-600 text-gray-900">
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="bg-gray-800 border-white/20 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>Nuevo Usuario</DialogTitle>
            <DialogDescription className="text-white/60">
              Completa el formulario para agregar un nuevo usuario
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="create-name">Nombre completo</Label>
              <Input
                id="create-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
              />
            </div>
            <div>
              <Label htmlFor="create-email">Email *</Label>
              <Input
                id="create-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
                required
              />
            </div>
            <div>
              <Label htmlFor="create-password">Contraseña *</Label>
              <Input
                id="create-password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
                placeholder="••••••"
                required
              />
            </div>
            <div>
              <Label htmlFor="create-confirm">Confirmar contraseña *</Label>
              <Input
                id="create-confirm"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="mt-1 bg-gray-900/50 border-white/10 text-white"
                placeholder="••••••"
                required
              />
            </div>
            <div>
              <Label htmlFor="create-role">Rol</Label>
              <Select value={formData.role} onValueChange={(value: any) => setFormData({ ...formData, role: value })}>
                <SelectTrigger className="mt-1 bg-gray-900/50 border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">Usuario</SelectItem>
                  <SelectItem value="ADMIN">Administrador</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)} className="border-white/20">
              Cancelar
            </Button>
            <Button onClick={handleCreate} disabled={isCreating} className="bg-amber-500 hover:bg-amber-600 text-gray-900">
              {isCreating ? 'Creando...' : 'Crear Usuario'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
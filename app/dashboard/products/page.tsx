'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Plus,
  Search,
  Download,
  Package,
  Coffee,
  Cake,
  Candy,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Croissant,
  Wifi,
  WifiOff,
  ArrowUpDown,
  ArrowDown,
  ArrowUp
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
import Image from 'next/image'
import { useSocket } from '@/hooks/useSocket'
import { toast } from 'sonner'
import { Product, productsService } from '@/lib/api/api-products'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { useRouter } from 'next/navigation'
import Loading from '@/components/dashboard/Loading'

const categoryIcons = {
  coffee: Coffee,
  alfajores: Candy,
  desserts: Cake,
  pastries: Croissant
}

const categoryLabels = {
  coffee: 'Cafés',
  alfajores: 'Alfajores',
  desserts: 'Postres',
  pastries: 'Pan y Medialunas'
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [sortBy, setSortBy] = useState<string>('createdAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const itemsPerPage = 10
  const router = useRouter()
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

  // Cargar productos con paginación y ordenamiento
  const loadProducts = useCallback(async () => {
    try {
      setLoading(true)
      const result = await productsService.getAll({
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        published: statusFilter === 'published' ? true : statusFilter === 'draft' ? false : undefined,
        search: searchQuery,
        page: currentPage,
        limit: itemsPerPage,
        sortBy,
        sortOrder
      })
      setProducts(result.products || [])
      setTotalPages(result.pagination?.totalPages || 1)
      setTotalItems(result.pagination?.total || 0)
    } catch (error) {
      console.error('Error loading products:', error)
      toast.error('Error al cargar los productos')
    } finally {
      setLoading(false)
    }
  }, [categoryFilter, statusFilter, searchQuery, currentPage, sortBy, sortOrder])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  // Función para actualizar un producto en el estado local
  const updateProductInState = (updatedProduct: Product) => {
    setProducts(prevProducts =>
      prevProducts.map(product =>
        product.id === updatedProduct.id ? updatedProduct : product
      )
    )
  }

  // Función para agregar un nuevo producto al estado local
  const addProductToState = (newProduct: Product) => {
    setProducts(prevProducts => [newProduct, ...prevProducts])
  }

  // Función para eliminar un producto del estado local
  const removeProductFromState = (productId: string) => {
    setProducts(prevProducts => prevProducts.filter(product => product.id !== productId))
  }

  // Suscribirse a eventos de WebSocket
  useEffect(() => {
    if (!subscribe) return

    const handleNewProduct = (data: any) => {
      console.log('📦 Nuevo producto:', data)
      toast.info(`Nuevo producto: ${data.product.name}`, { duration: 3000 })
      if (data.product) {
        addProductToState(data.product)
      }
    }

    const handleUpdateProduct = (data: any) => {
      console.log('🔄 Producto actualizado:', data)
      if (data.product) {
        updateProductInState(data.product)
      }
    }

    const handleDeleteProduct = (data: any) => {
      console.log('🗑️ Producto eliminado:', data)
      if (data.productId) {
        removeProductFromState(data.productId)
      }
    }

    const unsubscribeNew = subscribe(events.NEW_PRODUCT, handleNewProduct)
    const unsubscribeUpdate = subscribe(events.UPDATE_PRODUCT, handleUpdateProduct)
    const unsubscribeDelete = subscribe(events.DELETE_PRODUCT, handleDeleteProduct)

    return () => {
      unsubscribeNew()
      unsubscribeUpdate()
      unsubscribeDelete()
    }
  }, [subscribe, events])

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'published' && product.published) ||
      (statusFilter === 'draft' && !product.published)
    return matchesSearch && matchesCategory && matchesStatus
  })

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const handleDelete = async () => {
    if (productToDelete) {
      // Eliminación optimista - actualizar UI inmediatamente
      const productIdToDelete = productToDelete.id
      removeProductFromState(productIdToDelete)
      setDeleteDialogOpen(false)
      setProductToDelete(null)

      try {
        await productsService.delete(productIdToDelete)
        toast.success('Producto eliminado correctamente')
      } catch (error) {
        // Revertir si falla - recargar datos
        toast.error('Error al eliminar el producto')
        loadProducts()
      }
    }
  }

  const handleTogglePublish = async (product: Product) => {
    // Actualización optimista
    const updatedProduct = { ...product, published: !product.published }
    updateProductInState(updatedProduct)

    try {
      await productsService.togglePublish(product.id, !product.published)
      toast.success(product.published ? 'Producto despublicado' : 'Producto publicado')
    } catch (error) {
      // Revertir si falla
      updateProductInState(product)
      toast.error('Error al cambiar el estado')
    }
  }

  const formatPrice = (price: number) => {
    return productsService.formatPrice(price)
  }

  const handleExportExcel = async () => {
    try {
      const params: any = {}
      if (statusFilter !== 'all') params.isActive = statusFilter === 'active'

      await productsService.exportToExcel({
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        published: statusFilter === 'published' ? true : statusFilter === 'draft' ? false : undefined,
        search: searchQuery
      })

      toast.success('Exportación iniciada')
    } catch (error) {
      toast.error('Error al exportar productos')
    }
  }

  if (loading && products.length === 0) {
    return (
      <Loading />
    )
  }

  return (
    <div className="p-6">
      {/* Header con indicador WebSocket */}
      <PageHeader
        title="Productos"
        highlightedWord="ctos"
        description="Gestiona todos los productos de tu tienda"
        actions={[
          {
            label: isConnected ? "Tiempo real" : "Reconectando...",
            icon: isConnected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />,
            onClick: () => { },
            disabled: true,
            variant: 'outline'
          },
          {
            label: "Nuevo Producto",
            icon: <Plus className="h-3.5 w-3.5" />,
            onClick: () => router.push('/dashboard/products/new'),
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
                  placeholder="Buscar productos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-gray-900/50 border-white/10 text-white placeholder:text-white/40"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[180px] bg-gray-900/50 border-white/10 text-white">
                  <SelectValue placeholder="Categoría" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las categorías</SelectItem>
                  <SelectItem value="coffee">Cafés</SelectItem>
                  <SelectItem value="alfajores">Alfajores</SelectItem>
                  <SelectItem value="desserts">Postres</SelectItem>
                  <SelectItem value="pastries">Pan y Medialunas</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px] bg-gray-900/50 border-white/10 text-white">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="published">Publicados</SelectItem>
                  <SelectItem value="draft">Borradores</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="border-white/20 text-white/70 hover:text-white" onClick={handleExportExcel}>
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card className="bg-gray-800/50 border-white/10">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                {/* Producto - Ordenable */}
                <TableHead
                  className="text-white/60 cursor-pointer hover:text-white transition-colors select-none pl-[15px]"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center gap-2">
                    Producto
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

                {/* Categoría - No ordenable */}
                <TableHead className="text-white/60">Categoría</TableHead>

                {/* Precio - Ordenable */}
                <TableHead
                  className="text-white/60 cursor-pointer hover:text-white transition-colors select-none"
                  onClick={() => handleSort('price')}
                >
                  <div className="flex items-center gap-2">
                    Precio
                    {sortBy === 'price' ? (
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

                {/* Stock - Ordenable */}
                <TableHead
                  className="text-white/60 cursor-pointer hover:text-white transition-colors select-none"
                  onClick={() => handleSort('stock')}
                >
                  <div className="flex items-center gap-2">
                    Stock
                    {sortBy === 'stock' ? (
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

                {/* Estado - No ordenable */}
                <TableHead className="text-white/60">Estado</TableHead>

                {/* Publicado - No ordenable */}
                <TableHead className="text-white/60">Publicado</TableHead>

                {/* Acciones - No ordenable */}
                <TableHead className="text-white/60 text-right pr-[15px]">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedProducts.map((product, index) => {
                const CategoryIcon = categoryIcons[product.category]
                return (
                  <motion.tr
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="border-white/10 hover:bg-white/5 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-gray-700">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-medium text-white">{product.name}</p>
                          <p className="text-xs text-white/50 truncate max-w-[200px]">
                            {product.description}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <CategoryIcon className="h-4 w-4 text-white/60" />
                        <span className="text-white/80 text-sm">
                          {categoryLabels[product.category]}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-white font-medium">{formatPrice(product.price)}</span>
                    </TableCell>
                    <TableCell>
                      <Badge className={product.stock > 0 ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}>
                        {product.stock > 0 ? `${product.stock} unidades` : 'Agotado'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={product.published ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}>
                        {product.published ? 'Publicado' : 'Borrador'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() => handleTogglePublish(product)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${product.published ? 'bg-green-500' : 'bg-gray-600'
                          }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${product.published ? 'translate-x-6' : 'translate-x-1'
                            }`}
                        />
                      </button>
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
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/products/${product.id}/edit`}>
                              <Edit className="h-4 w-4 mr-2" />
                              Editar
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/products/${product.id}`}>
                              <Eye className="h-4 w-4 mr-2" />
                              Ver
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => {
                              setProductToDelete(product)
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

          {filteredProducts.length === 0 && (
            <div className="py-12 text-center">
              <Package className="h-12 w-12 mx-auto text-white/20 mb-4" />
              <p className="text-white/60">No se encontraron productos</p>
              <Button variant="link" onClick={() => {
                setSearchQuery('')
                setCategoryFilter('all')
                setStatusFilter('all')
              }} className="text-amber-400">
                Limpiar filtros
              </Button>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-4 border-t border-white/10">
              <p className="text-sm text-white/60">
                Mostrando {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredProducts.length)} de {filteredProducts.length} productos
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
            <DialogTitle>¿Eliminar producto?</DialogTitle>
            <DialogDescription className="text-white/60">
              Esta acción no se puede deshacer. El producto será eliminado permanentemente.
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
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowLeft,
  Edit,
  Trash2,
  Package,
  Coffee,
  Candy,
  Cake,
  DollarSign,
  ShoppingBag,
  Calendar,
  Eye,
  EyeOff,
  Wifi,
  WifiOff
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { productsService } from '@/lib/api/api-products'
import { useSocket } from '@/hooks/useSocket'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import Loading from '@/components/dashboard/Loading'

const categoryLabels = {
  coffee: 'Cafés',
  alfajores: 'Alfajores',
  desserts: 'Postres',
  pastries: 'Pan y Medialunas'
}

const categoryColors = {
  coffee: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  alfajores: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  desserts: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  pastries: 'bg-green-500/20 text-green-400 border-green-500/30'
}

export default function ViewProductPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.id as string
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  // WebSocket
  const { isConnected, subscribe, events } = useSocket()

  const loadProduct = useCallback(async () => {
    try {
      setLoading(true)
      const data = await productsService.getById(productId)
      setProduct(data.product)
    } catch (error) {
      console.error('Error al cargar producto:', error)
      toast.error('Error al cargar el producto')
    } finally {
      setLoading(false)
    }
  }, [productId])

  useEffect(() => {
    loadProduct()
  }, [loadProduct])

  // Suscribirse a eventos de actualización del producto
  useEffect(() => {
    if (!subscribe || !productId) return

    const handleUpdateProduct = (data: any) => {
      console.log('🔄 Producto actualizado en vista:', data)
      if (data.product && data.product.id === productId) {
        setProduct(data.product)
        toast.info('El producto ha sido actualizado', { duration: 3000 })
      }
    }

    const unsubscribeUpdate = subscribe(events.UPDATE_PRODUCT, handleUpdateProduct)

    return () => {
      unsubscribeUpdate()
    }
  }, [subscribe, events, productId])

  const handleDelete = async () => {
    // Eliminación optimista - actualizar UI inmediatamente
    setDeleteDialogOpen(false)

    try {
      await productsService.delete(productId)
      toast.success('Producto eliminado correctamente')
      router.push('/dashboard/products')
    } catch (error) {
      toast.error('Error al eliminar el producto')
      // Recargar si falla para mantener consistencia
      loadProduct()
    }
  }

  const handleTogglePublish = async () => {
    // Actualización optimista
    const originalPublished = product.published
    setProduct({ ...product, published: !product.published })

    try {
      await productsService.togglePublish(productId, !originalPublished)
      toast.success(originalPublished ? 'Producto despublicado' : 'Producto publicado')
    } catch (error) {
      // Revertir si falla
      setProduct({ ...product, published: originalPublished })
      toast.error('Error al cambiar el estado')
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
    return new Date(date).toLocaleDateString('es-AR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <Loading />
    )
  }

  if (!product) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <h2 className="text-white text-xl">Producto no encontrado</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Header con indicador WebSocket */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="text-white/70 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white">{product.name}</h1>
            <p className="text-white/70 text-sm mt-1">
              Detalles del producto
            </p>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          {/* Indicador de conexión WebSocket */}
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${isConnected ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
            {isConnected ? (
              <>
                <Wifi className="h-3 w-3 text-green-400" />
                <span className="text-white/60 text-xs">Tiempo real</span>
              </>
            ) : (
              <>
                <WifiOff className="h-3 w-3 text-red-400" />
                <span className="text-white/60 text-xs">Reconectando...</span>
              </>
            )}
          </div>
          <Link href={`/dashboard/products/${product.id}/edit`}>
            <Button variant="outline" className="border-white/20 text-white">
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Button>
          </Link>
          <Button
            variant="outline"
            className="border-red-500/50 text-red-400 hover:bg-red-500/10"
            onClick={() => setDeleteDialogOpen(true)}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Eliminar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Imagen */}
        <div className="lg:col-span-1">
          <Card className="bg-gray-800/50 border-white/10 sticky top-6">
            <CardContent className="p-6">
              <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-900 mb-4">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              </div>
              <Button
                onClick={handleTogglePublish}
                className="w-full mt-4"
                variant={product.published ? "destructive" : "default"}
              >
                {product.published ? (
                  <>
                    <EyeOff className="h-4 w-4 mr-2" />
                    Despublicar producto
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4 mr-2" />
                    Publicar producto
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Información */}
        <div className="lg:col-span-2 space-y-6">
          {/* Estado y categoría */}
          <Card className="bg-gray-800/50 border-white/10">
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-4 mb-6">
                <Badge className={categoryColors[product.category as keyof typeof categoryColors]}>
                  {categoryLabels[product.category as keyof typeof categoryLabels]}
                </Badge>
                <Badge className={product.published ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}>
                  {product.published ? 'Publicado' : 'Borrador'}
                </Badge>
                {product.featured && (
                  <Badge className="bg-purple-500/20 text-purple-400">
                    Destacado
                  </Badge>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-white/50 text-sm mb-1">Descripción</h3>
                  <p className="text-white">{product.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                  <div>
                    <div className="flex items-center gap-2 text-white/50 text-sm mb-1">
                      <DollarSign className="h-4 w-4" />
                      <span>Precio</span>
                    </div>
                    <p className="text-2xl font-bold text-amber-400">{formatPrice(product.price)}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-white/50 text-sm mb-1">
                      <ShoppingBag className="h-4 w-4" />
                      <span>Stock</span>
                    </div>
                    <p className={`text-xl font-bold ${product.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {product.stock > 0 ? `${product.stock} unidades` : 'Agotado'}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Información adicional */}
          <Card className="bg-gray-800/50 border-white/10">
            <CardContent className="p-6">
              <h3 className="text-white font-semibold mb-4">Información adicional</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-white/60">ID del producto</span>
                  <span className="text-white/80 font-mono text-sm">{product.id}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-white/60">Fecha de creación</span>
                  <div className="flex items-center gap-2 text-white/80">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(product.createdAt)}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-white/60">Última actualización</span>
                  <div className="flex items-center gap-2 text-white/80">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(product.updatedAt)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-gray-800 border-white/20 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
            <AlertDialogDescription className="text-white/60">
              Esta acción no se puede deshacer. El producto "{product.name}" será eliminado permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-gray-700 text-white hover:bg-gray-600 border-white/20">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-500 text-white hover:bg-red-600"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
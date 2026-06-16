'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Package, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Product, productsService } from '@/lib/api/api-products'
import { ProductForm } from '../../ProductForm'
import Loading from '@/components/dashboard/Loading'

export default function EditProductPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.id as string
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadProduct()
  }, [productId])

  const loadProduct = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await productsService.getById(productId)
      setProduct(data.product)
    } catch (err: any) {
      console.error('Error al cargar producto:', err)
      setError(err.message || 'Error al cargar el producto')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Loading />
    )
  }

  if (error || !product) {
    return (
      <div className="p-6">
        <div className="max-w-md mx-auto">
          <Card className="bg-gray-800/50 border-white/10">
            <CardContent className="p-6 text-center">
              <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
              <h2 className="text-white text-xl mb-2">Producto no encontrado</h2>
              <p className="text-white/60 mb-4">
                {error || 'El producto que buscas no existe o ha sido eliminado'}
              </p>
              <Button
                onClick={() => router.push('/dashboard/products')}
                className="bg-amber-500 hover:bg-amber-600 text-gray-900"
              >
                Volver a productos
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Editar producto</h1>
        <p className="text-white/70 text-sm mt-1">
          Modifica la información del producto
        </p>
      </div>
      <ProductForm product={product} isEditing />
    </div>
  )
}
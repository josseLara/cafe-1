'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent } from '@/components/ui/card'
import { AlertCircle, Link as LinkIcon, Package, Infinity } from 'lucide-react'
import { Product, productsService } from '@/lib/api/api-products'
import { Alert, AlertDescription } from '@/components/ui/alert'


interface ProductFormProps {
  product?: Product
  isEditing?: boolean
}

export function ProductForm({ product, isEditing = false }: ProductFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || 0,
    category: product?.category || 'coffee',
    stock: product?.stock || 0,
    trackStock: product?.trackStock !== undefined ? product.trackStock : true,
    published: product?.published || false,
    featured: product?.featured || false,
    image: product?.image || 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=400&fit=crop'
  })

  const handleImageUrlSubmit = () => {
    if (imageUrl && (imageUrl.startsWith('http://') || imageUrl.startsWith('https://'))) {
      setFormData({ ...formData, image: imageUrl })
      setShowUrlInput(false)
      setImageUrl('')
    } else {
      setError('Por favor ingresa una URL válida que comience con http:// o https://')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      if (isEditing && product) {
        await productsService.update(product.id, formData)
      } else {
        await productsService.create(formData)
      }
      router.push('/dashboard/products')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Error al guardar el producto')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive" className="bg-red-500/20 border-red-500 text-red-400">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-gray-800/50 border-white/10">
            <CardContent className="p-6 space-y-4">
              <div>
                <Label htmlFor="name" className="text-white">Nombre del producto *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1 bg-gray-900/50 border-white/10 text-white"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description" className="text-white">Descripción *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1 bg-gray-900/50 border-white/10 text-white"
                  rows={4}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price" className="text-white">Precio (ARS) *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                    className="mt-1 bg-gray-900/50 border-white/10 text-white"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="category" className="text-white">Categoría *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value: any) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger className="mt-1 bg-gray-900/50 border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="coffee">Cafés</SelectItem>
                      <SelectItem value="alfajores">Alfajores</SelectItem>
                      <SelectItem value="desserts">Postres</SelectItem>
                      <SelectItem value="pastries">Pan y Medialunas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Gestión de Inventario */}
              <div className="space-y-4 pt-2">
                <Label className="text-white">Gestión de Inventario</Label>
                <div className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      {formData.trackStock ? (
                        <Package className="h-5 w-5 text-amber-400" />
                      ) : (
                        <Infinity className="h-5 w-5 text-amber-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-white font-medium">
                        {formData.trackStock ? 'Controlar inventario' : 'Stock ilimitado'}
                      </p>
                      <p className="text-white/50 text-sm">
                        {formData.trackStock
                          ? 'El producto tendrá un stock limitado que se descontará al vender'
                          : 'El producto no requiere control de stock (ilimitado)'}
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={formData.trackStock}
                    onCheckedChange={(checked) => {
                      setFormData({ ...formData, trackStock: checked, stock: checked ? formData.stock : 0 })
                    }}
                  />
                </div>

                {formData.trackStock && (
                  <div>
                    <Label htmlFor="stock" className="text-white">Stock disponible</Label>
                    <Input
                      id="stock"
                      type="number"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                      className="mt-1 bg-gray-900/50 border-white/10 text-white"
                      required
                    />
                    <p className="text-white/40 text-xs mt-1">
                      Cantidad de unidades disponibles en inventario
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/50 border-white/10">
            <CardContent className="p-6">
              <Label className="text-white mb-2 block">Estado de publicación</Label>
              <div className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg">
                <div>
                  <p className="text-white font-medium">Publicar producto</p>
                  <p className="text-white/50 text-sm">El producto será visible en la tienda</p>
                </div>
                <Switch
                  checked={formData.published}
                  onCheckedChange={(checked) => setFormData({ ...formData, published: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg mt-4">
                <div>
                  <p className="text-white font-medium">Producto destacado</p>
                  <p className="text-white/50 text-sm">Mostrar en la página principal</p>
                </div>
                <Switch
                  checked={formData.featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Image Upload */}
        <div className="space-y-6">
          <Card className="bg-gray-800/50 border-white/10">
            <CardContent className="p-6">
              <Label className="text-white mb-2 block">Imagen del producto</Label>
              <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-900 mb-4">
                <Image
                  src={formData.image}
                  alt="Product preview"
                  fill
                  className="object-cover"
                />
              </div>

              {!showUrlInput ? (
                <div className="space-y-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full border-white/20 text-white"
                    onClick={() => setShowUrlInput(true)}
                  >
                    <LinkIcon className="h-4 w-4 mr-2" />
                    Usar URL de imagen
                  </Button>
                  <p className="text-white/40 text-xs text-center">
                    Recomendado: 400x400px, JPG o PNG
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Input
                      type="url"
                      placeholder="https://ejemplo.com/imagen.jpg"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="flex-1 bg-gray-900/50 border-white/10 text-white"
                    />
                    <Button
                      type="button"
                      onClick={handleImageUrlSubmit}
                      className="bg-amber-500 hover:bg-amber-600 text-gray-900"
                    >
                      Aplicar
                    </Button>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowUrlInput(false)
                      setImageUrl('')
                    }}
                    className="w-full text-white/50 hover:text-white"
                  >
                    Cancelar
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex gap-4 justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          className="border-white/20 text-white"
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading} className="bg-amber-500 hover:bg-amber-600 text-gray-900">
          {isLoading ? 'Guardando...' : isEditing ? 'Actualizar producto' : 'Crear producto'}
        </Button>
      </div>
    </form>
  )
}
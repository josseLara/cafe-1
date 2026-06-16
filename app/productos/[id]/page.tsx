// app/productos/[id]/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Minus, Plus, ShoppingCart, Coffee, Sparkles, Heart, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useCartStore } from '@/lib/store'
import { productsService } from '@/lib/api/api-products'
import { toast } from 'sonner'
import Loading from '@/components/dashboard/Loading'

interface Product {
  id: string
  name: string
  description: string
  price: number
  category: string
  stock: number
  published: boolean
  featured: boolean
  image: string
  sizes?: Array<{ name: string; price: number }>
  createdAt: string
  updatedAt: string
}

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedSize, setSelectedSize] = useState<{ name: string; price: number } | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    loadProduct()
  }, [])

  const loadProduct = async () => {
    try {
      setLoading(true)
      const data = await productsService.getById(params.id as string)
      setProduct(data.product)
      if (data.product?.sizes && data.product.sizes.length > 0) {
        setSelectedSize(data.product.sizes[0])
      }
    } catch (error) {
      console.error('Error loading product:', error)
      toast.error('Error al cargar el producto')
      router.push('/productos')
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const currentPrice = selectedSize?.price ?? product?.price ?? 0
  const totalPrice = currentPrice * quantity

  const handleAddToCart = () => {
    if (!product) return
    
    setIsAdding(true)
    addItem(product, quantity, selectedSize?.name, selectedSize?.price)
    
    setTimeout(() => {
      setIsAdding(false)
      toast.success(`${product.name} agregado al carrito`)
    }, 300)
  }

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      coffee: 'Café',
      alfajores: 'Alfajor',
      desserts: 'Postre',
      pastries: 'Panadería'
    }
    return labels[category] || category
  }

  if (loading) return <Loading />

  if (!product) {
    return (
      <div className="min-h-screen bg-background text-foreground font-body pb-8 pt-20">
        <div className="text-center pt-5 pb-12 border-b border-border relative">
          <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[60px] h-[2px] bg-primary" />
          <p className="font-title text-[11px] tracking-[0.25em] text-primary uppercase mb-2">Puerta del Sol</p>
          <h1 className="font-title text-3xl font-normal text-foreground tracking-wide mb-2">Producto no encontrado</h1>
        </div>
        <div className="text-center text-border text-sm py-4 border-t border-b border-border">— ✦ —</div>
        <div className="text-center py-16">
          <p className="text-muted-foreground mb-6">El producto que buscas no existe o fue eliminado.</p>
          <Link href="/productos">
            <Button className="bg-primary hover:bg-primary/80 text-primary-foreground">
              Ver todos los productos
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-8 pt-20">
      {/* Hero */}
      <div className="text-center pt-5 pb-8 border-b border-border relative">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[60px] h-[2px] bg-primary" />
        <p className="font-title text-[11px] tracking-[0.25em] text-primary uppercase mb-2">Puerta del Sol</p>
        <h1 className="font-title text-3xl font-normal text-foreground tracking-wide mb-2">Producto</h1>
      </div>

      <div className="text-center text-border text-sm py-4 border-t border-b border-border">— ✦ —</div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-6">
          <Link href="/" className="hover:text-primary transition-colors">Inicio</Link>
          <span>/</span>
          <Link href="/productos" className="hover:text-primary transition-colors">Productos</Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Imagen */}
          <div className="relative aspect-square rounded-lg overflow-hidden bg-secondary border border-border">
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
            <Badge className="absolute top-4 left-4 bg-background/90 text-primary border-border font-title text-[9px] tracking-[0.15em] uppercase">
              {getCategoryLabel(product.category)}
            </Badge>
          </div>

          {/* Información */}
          <div className="space-y-6">
            <div>
              <h1 className="font-title text-2xl font-normal text-foreground tracking-wide mb-2">
                {product.name}
              </h1>
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-primary text-xs">★</span>
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">(12 reseñas)</span>
              </div>
            </div>

            <p className="text-muted-foreground italic leading-relaxed">
              {product.description}
            </p>

            <Separator className="bg-border" />

            {/* Precio */}
            <div>
              <p className="font-title text-[10px] tracking-[0.15em] uppercase text-muted-foreground mb-2">Precio</p>
              <p className="font-title text-3xl text-primary">{formatPrice(currentPrice)}</p>
              {product.sizes && product.sizes.length > 0 && selectedSize && (
                <p className="text-xs text-muted-foreground mt-1">
                  Precio para tamaño {selectedSize.name}
                </p>
              )}
            </div>

            {/* Selector de tamaño */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <p className="font-title text-[10px] tracking-[0.15em] uppercase text-muted-foreground mb-3">Tamaño</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size.name}
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        "px-4 py-2 text-sm rounded-md border transition-all",
                        selectedSize?.name === size.name
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:border-primary/50"
                      )}
                    >
                      {size.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Cantidad */}
            <div>
              <p className="font-title text-[10px] tracking-[0.15em] uppercase text-muted-foreground mb-3">Cantidad</p>
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-md border border-border">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Total: <span className="text-primary font-medium">{formatPrice(totalPrice)}</span>
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleAddToCart}
                disabled={isAdding}
                className="flex-1 bg-primary hover:bg-primary/80 text-primary-foreground font-title text-[11px] tracking-[0.15em] uppercase py-6 rounded-md"
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                {isAdding ? 'Agregando...' : 'Agregar al carrito'}
              </Button>
              <Button
                variant="outline"
                className="border-border text-muted-foreground hover:text-primary hover:border-primary"
              >
                <Heart className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="border-border text-muted-foreground hover:text-primary hover:border-primary"
              >
                <Share2 className="h-4 w-4" />
              </Button>
            </div>

            {/* Información adicional */}
            <div className="rounded-lg bg-secondary/30 p-4 border border-border mt-4">
              <div className="flex items-center gap-3 text-sm">
                <Coffee className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">Producto de alta calidad</span>
              </div>
              <Separator className="bg-border my-3" />
              <div className="flex items-center gap-3 text-sm">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">Ingredientes seleccionados</span>
              </div>
            </div>
          </div>
        </div>

        {/* Productos relacionados (opcional) */}
        <div className="mt-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-border" />
            <p className="font-title text-[10px] tracking-[0.15em] uppercase text-primary">También te puede interesar</p>
            <div className="flex-1 h-px bg-border" />
          </div>
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground italic">
              Pronto más productos relacionados
            </p>
          </div>
        </div>
      </div>

      <div className="text-center py-5 text-muted-foreground/40 text-[11px] tracking-[0.12em] uppercase font-title border-t border-border mt-6">— Buen provecho —</div>
    </div>
  )
}

// Helper function for cn
import { cn } from '@/lib/utils'
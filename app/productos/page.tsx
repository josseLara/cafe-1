// app/productos/page.tsx
'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  Search,
  Coffee,
  Candy,
  Cake,
  Croissant,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { productsService } from '@/lib/api/api-products'
import { ProductCard } from '@/components/product-card'
import Loading from '@/components/dashboard/Loading'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

type ProductCategory = 'coffee' | 'alfajores' | 'desserts' | 'pastries'

interface Product {
  id: string
  name: string
  description: string
  price: number
  category: ProductCategory
  stock: number
  published: boolean
  featured: boolean
  image: string
  createdAt: string
  updatedAt: string
  sizes?: Array<{ name: string; price: number }>
}

export default function ProductosPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all')
  const [currentDate, setCurrentDate] = useState('')

  useEffect(() => {
    loadProducts()
    setCurrentDate(format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es }))
  }, [])

  const loadProducts = async () => {
    try {
      setLoading(true)
      const productsData = await productsService.getAll({ published: true })
      setProducts(productsData.products || [])
    } catch (error) {
      console.error('Error loading products:', error)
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

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
      return matchesSearch && matchesCategory
    })
  }, [products, searchQuery, selectedCategory])

  if (loading) return <Loading />

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-8 pt-20">
      {/* Hero */}
      <div className="text-center pt-5 pb-12 border-b border-border relative">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[60px] h-[2px] bg-primary" />
        <p className="font-title text-[11px] tracking-[0.25em] text-primary uppercase mb-2">Puerta del Sol</p>
        <h1 className="font-title text-3xl font-normal text-foreground tracking-wide mb-2">Nuestros Productos</h1>
        <p className="text-sm italic text-muted-foreground max-w-md mx-auto">
          Descubrí nuestra selección de cafés, alfajores, postres y panadería artesanal
        </p>
      </div>

      <div className="text-center text-border text-sm py-4 border-t border-b border-border">— ✦ —</div>

      {/* Sección de Todos los Productos */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-6">
          <div className="flex-1 h-px bg-border" />
          <Coffee className="text-primary" size={18} />
          <h2 className="font-title text-sm tracking-[0.2em] uppercase text-primary">Todos los Productos</h2>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Filtros */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-8">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Buscar productos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-background border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            {[
              { value: 'all' as const, label: 'Todos', icon: null },
              { value: 'coffee' as const, label: 'Cafés', icon: Coffee },
              { value: 'alfajores' as const, label: 'Alfajores', icon: Candy },
              { value: 'desserts' as const, label: 'Postres', icon: Cake },
              { value: 'pastries' as const, label: 'Panadería', icon: Croissant },
            ].map((cat) => {
              const Icon = cat.icon
              return (
                <button
                  key={cat.value}
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`px-4 py-1.5 text-xs font-medium rounded-full transition-all duration-200 flex items-center gap-2 ${
                    selectedCategory === cat.value
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                  }`}
                >
                  {Icon && <Icon className="h-3.5 w-3.5" />}
                  {cat.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Grid de productos */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-border text-lg tracking-[8px] mb-6">✦</div>
            <p className="text-xl text-foreground mb-2">No se encontraron productos</p>
            <p className="text-sm text-muted-foreground">Probá con otros filtros o buscá otro término</p>
            <Button
              variant="link"
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('all')
              }}
              className="text-primary mt-4"
            >
              Limpiar filtros
            </Button>
          </div>
        ) : selectedCategory === 'all' ? (
          <>
            {/* Cafés */}
            {filteredProducts.filter(p => p.category === 'coffee').length > 0 && (
              <div className="mb-12">
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex-1 h-px bg-border" />
                  <Coffee className="text-primary" size={16} />
                  <h3 className="font-title text-[10px] tracking-[0.15em] uppercase text-primary">Cafés</h3>
                  <div className="flex-1 h-px bg-border" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 border-l border-t border-border">
                  {filteredProducts
                    .filter(p => p.category === 'coffee')
                    .map((product) => (
                      <ProductCard key={product.id} product={product} variant="compact" />
                    ))}
                </div>
              </div>
            )}

            {/* Alfajores */}
            {filteredProducts.filter(p => p.category === 'alfajores').length > 0 && (
              <div className="mb-12">
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex-1 h-px bg-border" />
                  <Candy className="text-primary" size={16} />
                  <h3 className="font-title text-[10px] tracking-[0.15em] uppercase text-primary">Alfajores</h3>
                  <div className="flex-1 h-px bg-border" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 border-l border-t border-border">
                  {filteredProducts
                    .filter(p => p.category === 'alfajores')
                    .map((product) => (
                      <ProductCard key={product.id} product={product} variant="compact" />
                    ))}
                </div>
              </div>
            )}

            {/* Postres */}
            {filteredProducts.filter(p => p.category === 'desserts').length > 0 && (
              <div className="mb-12">
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex-1 h-px bg-border" />
                  <Cake className="text-primary" size={16} />
                  <h3 className="font-title text-[10px] tracking-[0.15em] uppercase text-primary">Postres</h3>
                  <div className="flex-1 h-px bg-border" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 border-l border-t border-border">
                  {filteredProducts
                    .filter(p => p.category === 'desserts')
                    .map((product) => (
                      <ProductCard key={product.id} product={product} variant="compact" />
                    ))}
                </div>
              </div>
            )}

            {/* Panadería */}
            {filteredProducts.filter(p => p.category === 'pastries').length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex-1 h-px bg-border" />
                  <Croissant className="text-primary" size={16} />
                  <h3 className="font-title text-[10px] tracking-[0.15em] uppercase text-primary">Panadería</h3>
                  <div className="flex-1 h-px bg-border" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 border-l border-t border-border">
                  {filteredProducts
                    .filter(p => p.category === 'pastries')
                    .map((product) => (
                      <ProductCard key={product.id} product={product} variant="compact" />
                    ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 border-l border-t border-border">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="compact" />
            ))}
          </div>
        )}
      </div>

      <div className="text-center py-5 text-muted-foreground/40 text-[11px] tracking-[0.12em] uppercase font-title border-t border-border mt-6">— Buen provecho —</div>
    </div>
  )
}
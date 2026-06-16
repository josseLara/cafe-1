// components/product-card.tsx
'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Plus, Minus, ShoppingCart, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCartStore, type Product } from '@/lib/store'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface ProductCardProps {
  product: Product
  showActions?: boolean
  variant?: 'default' | 'compact'
}

export function ProductCard({ product, showActions = true, variant = 'default' }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem)
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0])
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const currentPrice = selectedSize?.price ?? product.price

  const handleAddToCart = () => {
    setIsAdding(true)
    addItem(product, quantity, selectedSize?.name, selectedSize?.price)
    setTimeout(() => {
      setIsAdding(false)
      setQuantity(1)
    }, 500)
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(price)
  }

  if (variant === 'compact') {
    return (
      <div 
        className="group border-r border-b border-border bg-card hover:bg-card/70 transition-all cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="relative aspect-square overflow-hidden bg-muted">
          <span className="absolute top-2 left-2 z-10 font-cinzel text-[9px] tracking-[0.15em] uppercase bg-background text-primary px-2 py-0.5 rounded border border-border">
            {product.category === 'coffee' ? 'Café' : product.category === 'alfajores' ? 'Alfajor' : 'Postre'}
          </span>
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          
          {/* Hover overlay con acciones */}
          {isHovered && showActions && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <Link href={`/productos/${product.id}`}>
                <Button size="sm" variant="secondary" className="gap-1 text-xs h-8 px-3">
                  <Eye className="h-3.5 w-3.5" />
                  Ver
                </Button>
              </Link>
              <Button 
                size="sm" 
                onClick={handleAddToCart}
                disabled={isAdding}
                className="gap-1 text-xs h-8 px-3 bg-primary hover:bg-primary/80 text-primary-foreground"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                {isAdding ? 'Agregado' : 'Agregar'}
              </Button>
            </div>
          )}
        </div>
        
        <div className="p-3">
          <h3 className="font-cinzel text-sm tracking-wide text-foreground mb-1 line-clamp-1">{product.name}</h3>
          <p className="text-xs italic text-muted-foreground line-clamp-2 mb-2">{product.description}</p>
          
          {/* Size selector compacto */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {product.sizes.map((size) => (
                <button
                  key={size.name}
                  onClick={() => setSelectedSize(size)}
                  className={cn(
                    'px-2 py-0.5 text-[10px] font-medium rounded transition-colors',
                    selectedSize?.name === size.name
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                  )}
                >
                  {size.name}
                </button>
              ))}
            </div>
          )}
          
          <div className="flex items-center justify-between">
            <p className="font-cinzel text-base text-primary">{formatPrice(currentPrice)}</p>
            
            {!isHovered && showActions && (
              <Button
                size="sm"
                onClick={handleAddToCart}
                disabled={isAdding}
                variant="ghost"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-primary"
              >
                <ShoppingCart className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Versión default (más grande con cantidad)
  return (
    <div className="group overflow-hidden bg-card transition-all hover:shadow-lg border border-border rounded-lg">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute top-2 left-2 z-10 font-cinzel text-[9px] tracking-[0.15em] uppercase bg-background/90 text-primary px-2 py-0.5 rounded border border-border backdrop-blur-sm">
          {product.category === 'coffee' ? 'Café' : product.category === 'alfajores' ? 'Alfajor' : 'Postre'}
        </span>
      </div>

      <div className="p-4">
        <h3 className="font-cinzel text-base tracking-wide text-foreground mb-1">{product.name}</h3>
        <p className="text-sm italic text-muted-foreground line-clamp-2 mb-3">{product.description}</p>

        {/* Size selector */}
        {product.sizes && product.sizes.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {product.sizes.map((size) => (
              <button
                key={size.name}
                onClick={() => setSelectedSize(size)}
                className={cn(
                  'px-2.5 py-1 text-xs font-medium rounded transition-colors',
                  selectedSize?.name === size.name
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                )}
              >
                {size.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="font-cinzel text-xl text-primary">{formatPrice(currentPrice)}</span>

          <div className="flex items-center gap-2">
            {/* Quantity controls */}
            <div className="flex items-center rounded-md border border-border">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Reducir cantidad"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-7 text-center text-sm font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Aumentar cantidad"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={isAdding}
              className="gap-1 h-8 px-3 bg-primary hover:bg-primary/80 text-primary-foreground"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              <span className="text-xs">{isAdding ? 'Agregado' : 'Agregar'}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
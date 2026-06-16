'use client'

import Image from 'next/image'
import { X, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCartStore, type Product } from '@/lib/store'

interface CompareDrawerProps {
  products: Product[]
  isOpen: boolean
  onClose: () => void
}

export function CompareDrawer({ products, isOpen, onClose }: CompareDrawerProps) {
  const addItem = useCartStore((state) => state.addItem)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(price)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Drawer */}
      <div className="absolute bottom-0 left-0 right-0 max-h-[80vh] overflow-auto rounded-t-3xl bg-card p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">Comparar Productos</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr>
                <th className="text-left p-3 text-sm font-medium text-muted-foreground">
                  Característica
                </th>
                {products.map((product) => (
                  <th key={product.id} className="p-3 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="relative h-24 w-24 rounded-lg overflow-hidden">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <span className="font-semibold text-foreground">{product.name}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="p-3 text-sm font-medium text-muted-foreground">Precio</td>
                {products.map((product) => (
                  <td key={product.id} className="p-3 text-center">
                    <span className="text-xl font-bold text-primary">
                      {formatPrice(product.price)}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-sm font-medium text-muted-foreground">Categoría</td>
                {products.map((product) => (
                  <td key={product.id} className="p-3 text-center text-foreground">
                    {product.category === 'coffee'
                      ? 'Café'
                      : product.category === 'alfajores'
                        ? 'Alfajor'
                        : 'Postre'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-sm font-medium text-muted-foreground">Descripción</td>
                {products.map((product) => (
                  <td key={product.id} className="p-3 text-center text-sm text-muted-foreground">
                    {product.description}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-sm font-medium text-muted-foreground">Tamaños</td>
                {products.map((product) => (
                  <td key={product.id} className="p-3 text-center text-foreground">
                    {product.sizes ? (
                      <div className="flex flex-col gap-1">
                        {product.sizes.map((size) => (
                          <span key={size.name} className="text-sm">
                            {size.name}: {formatPrice(size.price)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      'Único'
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 text-sm font-medium text-muted-foreground">Acción</td>
                {products.map((product) => (
                  <td key={product.id} className="p-3 text-center">
                    <Button
                      onClick={() => {
                        addItem(product, 1, product.sizes?.[0]?.name, product.sizes?.[0]?.price)
                        onClose()
                      }}
                      className="gap-2"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Agregar
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

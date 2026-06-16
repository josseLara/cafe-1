// app/cart/page.tsx
'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ArrowLeft, DollarSign, Coffee } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useCartStore } from '@/lib/store'
import { convertUSDtoARS, formatUSD } from '@/lib/converter/currency-converter'

export default function CartPage() {
  const { items, removeItem, updateQuantity, getTotalPrice, clearCart } = useCartStore()
  const [usdRates, setUsdRates] = useState<{ usdToArs: number; lastUpdated: Date | null }>({
    usdToArs: 0,
    lastUpdated: null,
  })
  const [loadingRate, setLoadingRate] = useState(true)

  useEffect(() => {
    loadExchangeRate()
  }, [])

  const loadExchangeRate = async () => {
    try {
      const result = await convertUSDtoARS(1)
      setUsdRates({
        usdToArs: result.rate,
        lastUpdated: result.lastUpdated,
      })
    } catch (error) {
      console.error('Error al cargar tasa de cambio:', error)
      setUsdRates({
        usdToArs: 1300,
        lastUpdated: null,
      })
    } finally {
      setLoadingRate(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const formatUSDPrice = (priceARS: number) => {
    if (usdRates.usdToArs === 0) return 'USD ---'
    const usdAmount = priceARS / usdRates.usdToArs
    return formatUSD(usdAmount)
  }

  const subtotal = getTotalPrice()
  const shipping = 0
  const total = subtotal + shipping

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background text-foreground font-body pb-8 pt-20">
        <div className="text-center pt-5 pb-12 border-b border-border relative">
          <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[60px] h-[2px] bg-primary" />
          <p className="font-title text-[11px] tracking-[0.25em] text-primary uppercase mb-2">Puerta del Sol</p>
          <h1 className="font-title text-3xl font-normal text-foreground tracking-wide mb-2">Tu Carrito</h1>
          <p className="text-sm italic text-muted-foreground max-w-md mx-auto">Revisá tus productos antes de finalizar</p>
        </div>

        <div className="text-center text-border text-sm py-4 border-t border-b border-border">— ✦ —</div>

        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="h-10 w-10 text-primary" />
          </div>
          <h2 className="font-title text-xl font-normal text-foreground mb-2">Tu carrito está vacío</h2>
          <p className="text-sm italic text-muted-foreground mb-6">Agregá productos desde nuestro menú para comenzar tu pedido</p>
          <Link href="/menu">
            <Button className="bg-primary hover:bg-primary/80 text-primary-foreground font-title text-[11px] tracking-[0.15em] uppercase">
              Ver Menú
            </Button>
          </Link>
        </div>

        <div className="text-center py-5 text-muted-foreground/40 text-[11px] tracking-[0.12em] uppercase font-title border-t border-border mt-6">— Buen provecho —</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-8 pt-20">
      {/* Hero */}
      <div className="text-center pt-5 pb-12 border-b border-border relative">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[60px] h-[2px] bg-primary" />
        <p className="font-title text-[11px] tracking-[0.25em] text-primary uppercase mb-2">Puerta del Sol</p>
        <h1 className="font-title text-3xl font-normal text-foreground tracking-wide mb-2">Tu Carrito</h1>
        <p className="text-sm italic text-muted-foreground max-w-md mx-auto">Revisá tus productos antes de finalizar</p>
      </div>

      <div className="text-center text-border text-sm py-4 border-t border-b border-border">— ✦ —</div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px w-12 bg-border" />
            <p className="font-title text-[10px] tracking-[0.15em] uppercase text-muted-foreground">
              {items.length} {items.length === 1 ? 'producto' : 'productos'}
            </p>
            <div className="flex-1 h-px w-12 bg-border" />
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearCart} 
            className="font-title text-[10px] tracking-[0.15em] uppercase text-muted-foreground hover:text-primary"
          >
            Vaciar carrito
          </Button>
        </div>

        {/* Tasa de cambio actual */}
        {!loadingRate && usdRates.usdToArs > 0 && (
          <div className="mb-4 text-right">
            <p className="text-[10px] italic text-muted-foreground">
              Tasa de cambio: 1 USD = {formatPrice(usdRates.usdToArs)}
              {usdRates.lastUpdated && (
                <span className="ml-2">
                  (Act: {usdRates.lastUpdated.toLocaleTimeString()})
                </span>
              )}
            </p>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <Card className="bg-card border-border rounded-lg">
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {items.map((item) => {
                    const itemPrice = item.sizePrice ?? item.product.price
                    const itemTotal = itemPrice * item.quantity
                    return (
                      <div
                        key={`${item.product.id}-${item.size}`}
                        className="flex gap-4 p-5"
                      >
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-secondary">
                          <Image
                            src={item.product.image}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                        </div>

                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-title text-sm tracking-wide text-foreground">{item.product.name}</h3>
                              {item.size && (
                                <p className="text-xs italic text-muted-foreground">{item.size}</p>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeItem(item.product.id, item.size)}
                              className="h-7 w-7 text-muted-foreground hover:text-primary"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>

                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="flex items-center rounded-md border border-border">
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item.product.id,
                                    Math.max(1, item.quantity - 1),
                                    item.size
                                  )
                                }
                                className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                                aria-label="Reducir cantidad"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-medium">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(item.product.id, item.quantity + 1, item.size)
                                }
                                className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                                aria-label="Aumentar cantidad"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <div className="text-right">
                              <p className="font-title text-base text-primary">
                                {formatPrice(itemTotal)}
                              </p>
                              {!loadingRate && usdRates.usdToArs > 0 && (
                                <p className="text-[10px] text-muted-foreground">
                                  {formatUSDPrice(itemTotal)} USD
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            <div className="mt-6">
              <Link href="/menu">
                <Button variant="outline" className="border-border text-muted-foreground hover:text-primary hover:border-primary">
                  <ArrowLeft className="mr-2 h-3.5 w-3.5" />
                  Seguir comprando
                </Button>
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="bg-card border-border rounded-lg sticky top-24 pt-4">
              <CardHeader className="pb-3">
                <CardTitle className="font-title text-sm tracking-[0.2em] uppercase text-primary">Resumen del Pedido</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <div className="text-right">
                    <span className="text-foreground">{formatPrice(subtotal)}</span>
                    {!loadingRate && usdRates.usdToArs > 0 && (
                      <p className="text-[10px] text-muted-foreground">{formatUSDPrice(subtotal)} USD</p>
                    )}
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Envío</span>
                  <div className="text-right">
                    <span className="text-foreground">
                      {shipping === 0 ? 'Gratis' : formatPrice(shipping)}
                    </span>
                    {!loadingRate && usdRates.usdToArs > 0 && shipping > 0 && (
                      <p className="text-[10px] text-muted-foreground">{formatUSDPrice(shipping)} USD</p>
                    )}
                  </div>
                </div>
                {shipping > 0 && (
                  <p className="text-[10px] italic text-muted-foreground text-right">
                    Envío gratis en pedidos mayores a {formatPrice(5000)}
                  </p>
                )}

                <Separator className="bg-border" />

                <div className="flex justify-between pt-2">
                  <span className="font-title text-sm text-foreground">Total</span>
                  <div className="text-right">
                    <span className="font-title text-2xl text-primary">{formatPrice(total)}</span>
                    {!loadingRate && usdRates.usdToArs > 0 && (
                      <p className="text-[10px] text-muted-foreground">{formatUSDPrice(total)} USD</p>
                    )}
                  </div>
                </div>

                <Link href="/checkout" className="block">
                  <Button className="w-full bg-primary hover:bg-primary/80 text-primary-foreground font-title text-[11px] tracking-[0.15em] uppercase py-6 rounded-md">
                    Continuar al Checkout
                    <ArrowRight className="ml-2 h-3.5 w-3.5" />
                  </Button>
                </Link>

                <div className="rounded-lg bg-secondary/30 p-2 text-center border border-border">
                  <p className="text-[10px] italic text-muted-foreground">
                    Pago seguro con tarjeta de crédito/débito a través de Stripe
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="text-center py-5 text-muted-foreground/40 text-[11px] tracking-[0.12em] uppercase font-title border-t border-border mt-6">— Buen provecho —</div>
    </div>
  )
}
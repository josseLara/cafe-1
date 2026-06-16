// app/order-tracking/[id]/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { Clock, CheckCircle, Coffee, Package, Gift, XCircle, MapPin, Phone, User, Wifi, WifiOff, ArrowLeft } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useSocket } from '@/hooks/useSocket'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { Order, ordersService } from '@/lib/api/api-orders'

const statusSteps = [
  { status: 'PENDING_PAYMENT', label: 'Pendiente de Pago', icon: Clock, description: 'Estamos esperando el pago de tu pedido' },
  { status: 'PENDING', label: 'Pedido Recibido', icon: Clock, description: 'Tu pedido ha sido recibido' },
  { status: 'CONFIRMED', label: 'Confirmado', icon: CheckCircle, description: 'Hemos confirmado tu pedido' },
  { status: 'PREPARING', label: 'En Preparación', icon: Coffee, description: 'Estamos preparando tu pedido' },
  { status: 'READY', label: 'Listo para Retirar', icon: Package, description: 'Tu pedido está listo' },
  { status: 'COMPLETED', label: 'Entregado', icon: Gift, description: '¡Disfruta tu pedido!' },
]

const statusColors: Record<string, string> = {
  PENDING_PAYMENT: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  PENDING: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  CONFIRMED: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  PREPARING: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  READY: 'bg-green-500/20 text-green-400 border-green-500/30',
  COMPLETED: 'bg-green-500/20 text-green-400 border-green-500/30',
  CANCELLED: 'bg-red-500/20 text-red-400 border-red-500/30',
}

const statusLabels: Record<string, string> = {
  PENDING_PAYMENT: 'Pendiente de Pago',
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmado',
  PREPARING: 'En preparación',
  READY: 'Listo para retirar',
  COMPLETED: 'Entregado',
  CANCELLED: 'Cancelado',
}

export default function OrderTrackingPage() {
  const params = useParams()
  const orderId = params.id as string
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const { isConnected, subscribe, events } = useSocket()

  const loadOrder = useCallback(async () => {
    try {
      const data = await ordersService.getById(orderId)
      setOrder(data.order)
    } catch (err) {
      setError('No se pudo encontrar el pedido')
    } finally {
      setLoading(false)
    }
  }, [orderId])

  useEffect(() => {
    loadOrder()
  }, [loadOrder])

  const updateOrderStatusLocally = (updatedOrder: Order) => {
    if (updatedOrder.id === orderId) {
      setOrder(prevOrder => ({
        ...prevOrder!,
        status: updatedOrder.status,
        updatedAt: updatedOrder.updatedAt
      }))
      toast.info(`Tu pedido ahora está ${statusLabels[updatedOrder.status]}`, {
        duration: 5000,
        icon: '📦',
      })
    }
  }

  useEffect(() => {
    if (!subscribe) return

    const handleUpdateOrder = (data: any) => {
      console.log('🔄 Pedido actualizado:', data)
      if (data.order) {
        updateOrderStatusLocally(data.order)
      }
    }

    const unsubscribeUpdate = subscribe(events.UPDATE_ORDER, handleUpdateOrder)

    return () => {
      unsubscribeUpdate()
    }
  }, [subscribe, events, orderId])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(price)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground font-body flex items-center justify-center pt-20">
        <div className="text-center">
          <Coffee className="h-10 w-10 animate-spin text-primary mx-auto mb-3" />
          <p className="text-sm italic text-muted-foreground">Cargando tu pedido...</p>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-background text-foreground font-body pb-8 pt-20">
        <div className="text-center pt-5 pb-12 border-b border-border relative">
          <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[60px] h-[2px] bg-primary" />
          <p className="font-title text-[11px] tracking-[0.25em] text-primary uppercase mb-2">Puerta del Sol</p>
          <h1 className="font-title text-3xl font-normal text-foreground tracking-wide mb-2">Seguimiento</h1>
        </div>

        <div className="text-center text-border text-sm py-4 border-t border-b border-border">— ✦ —</div>

        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <XCircle className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="font-title text-xl font-normal text-foreground mb-2">Pedido no encontrado</h2>
          <p className="text-sm italic text-muted-foreground mb-6">
            No pudimos encontrar tu pedido. Verificá el número de seguimiento.
          </p>
          <Link href="/">
            <Button className="bg-primary hover:bg-primary/80 text-primary-foreground font-title text-[11px] tracking-[0.15em] uppercase">
              Volver al inicio
            </Button>
          </Link>
        </div>

        <div className="text-center py-5 text-muted-foreground/40 text-[11px] tracking-[0.12em] uppercase font-title border-t border-border mt-6">— Buen provecho —</div>
      </div>
    )
  }

  const currentStepIndex = statusSteps.findIndex(s => s.status === order.status)
  const isCancelled = order.status === 'CANCELLED'

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-8 pt-20">
      {/* Hero */}
      <div className="text-center pt-5 pb-12 border-b border-border relative">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[60px] h-[2px] bg-primary" />
        <p className="font-title text-[11px] tracking-[0.25em] text-primary uppercase mb-2">Puerta del Sol</p>
        <h1 className="font-title text-3xl font-normal text-foreground tracking-wide mb-2">Estado del Pedido</h1>
        <p className="text-sm italic text-muted-foreground">
          Pedido #{order.orderNumber.toString().padStart(3, '0')}
        </p>
      </div>

      <div className="text-center text-border text-sm py-4 border-t border-b border-border">— ✦ —</div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* WebSocket Status */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] ${isConnected ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
            {isConnected ? (
              <>
                <Wifi className="h-2.5 w-2.5" />
                <span className="font-title tracking-wide">Tiempo real</span>
              </>
            ) : (
              <>
                <WifiOff className="h-2.5 w-2.5" />
                <span className="font-title tracking-wide">Reconectando</span>
              </>
            )}
          </div>
        </div>

        {/* QR Code */}
        {order.qrCode && (
          <Card className="bg-card border-border rounded-lg mb-6 text-center">
            <CardContent className="p-6">
              <img src={order.qrCode} alt="QR Code" className="w-24 h-24 mx-auto mb-3" />
              <p className="font-title text-[9px] tracking-[0.15em] uppercase text-muted-foreground">
                Mostrá este código QR al retirar tu pedido
              </p>
            </CardContent>
          </Card>
        )}

        {/* Status Timeline */}
        {!isCancelled && (
          <Card className="bg-card border-border rounded-lg mb-6">
            <CardContent className="p-6">
              <div className="relative">
                {statusSteps.map((step, idx) => {
                  const Icon = step.icon
                  const isCompleted = idx <= currentStepIndex
                  const isCurrent = idx === currentStepIndex
                  
                  return (
                    <div key={step.status} className="flex gap-4 mb-6 last:mb-0">
                      <div className="relative">
                        <div className={cn(
                          "w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all",
                          isCompleted 
                            ? "bg-primary/10 border-primary text-primary"
                            : "bg-secondary border-border text-muted-foreground"
                        )}>
                          <Icon className="h-4 w-4" />
                        </div>
                        {idx < statusSteps.length - 1 && (
                          <div className={cn(
                            "absolute top-9 left-4 w-px h-10 transition-all",
                            isCompleted ? "bg-primary" : "bg-border"
                          )} />
                        )}
                      </div>
                      <div className="flex-1 pt-1">
                        <p className={cn(
                          "font-title text-[11px] tracking-[0.1em] uppercase transition-colors",
                          isCurrent ? "text-primary" : isCompleted ? "text-foreground" : "text-muted-foreground"
                        )}>
                          {step.label}
                        </p>
                        <p className="text-xs italic text-muted-foreground">{step.description}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {isCancelled && (
          <Card className="bg-card border-border rounded-lg mb-6">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-3">
                <XCircle className="h-6 w-6 text-red-500" />
              </div>
              <h3 className="font-title text-sm tracking-[0.1em] uppercase text-foreground mb-1">Pedido Cancelado</h3>
              <p className="text-xs italic text-muted-foreground">
                Este pedido ha sido cancelado. Si tienes dudas, contactanos.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Order Details */}
        <Card className="bg-card border-border rounded-lg pt-4">
          <CardHeader className="pb-3">
            <CardTitle className="font-title text-sm tracking-[0.2em] uppercase text-primary">Detalles del Pedido</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-title text-[9px] tracking-[0.15em] uppercase text-muted-foreground">Cliente</p>
                <p className="text-foreground text-sm">{order.customerName}</p>
              </div>
              <div>
                <p className="font-title text-[9px] tracking-[0.15em] uppercase text-muted-foreground">Teléfono</p>
                <p className="text-foreground text-sm">{order.customerPhone}</p>
              </div>
              {order.pickupTime && (
                <div>
                  <p className="font-title text-[9px] tracking-[0.15em] uppercase text-muted-foreground">Hora estimada</p>
                  <p className="text-foreground text-sm">{order.pickupTime}</p>
                </div>
              )}
              <div>
                <p className="font-title text-[9px] tracking-[0.15em] uppercase text-muted-foreground">Fecha</p>
                <p className="text-foreground text-sm">
                  {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>
            </div>

            <Separator className="bg-border" />

            <div className="space-y-2">
              {order.items.map((item: any, idx: number) => (
                <div key={idx} className="flex justify-between text-sm">
                  <div>
                    <span className="font-title text-primary text-[10px] mr-1">{item.quantity}x</span>
                    <span className="text-foreground">{item.product?.name}</span>
                  </div>
                  <span className="text-foreground">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <Separator className="bg-border" />

            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-foreground">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">IVA (21%)</span>
                <span className="text-foreground">{formatPrice(order.tax)}</span>
              </div>
              <div className="flex justify-between pt-2">
                <span className="font-title text-sm text-foreground">Total</span>
                <span className="font-title text-lg text-primary">{formatPrice(order.total)}</span>
              </div>
            </div>

            {order.notes && (
              <>
                <Separator className="bg-border" />
                <div>
                  <p className="font-title text-[9px] tracking-[0.15em] uppercase text-muted-foreground mb-1">Notas adicionales</p>
                  <p className="text-sm italic text-foreground">{order.notes}</p>
                </div>
              </>
            )}

            <div className="rounded-lg bg-secondary/30 p-3 border border-border mt-2">
              <div className="flex items-center gap-2 justify-center">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs italic text-muted-foreground">
                  Retirá tu pedido en nuestra sucursal
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Información de contacto */}
        <Card className="bg-card border-border rounded-lg mt-6">
          <CardContent className="p-4 text-center">
            <p className="text-xs italic text-muted-foreground">
              ¿Tenés alguna duda? Llamanos al <span className="text-primary font-medium">11 1234-5678</span>
            </p>
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <Link href="/">
            <Button variant="outline" className="border-border text-muted-foreground hover:text-primary hover:border-primary text-xs">
              <ArrowLeft className="mr-2 h-3 w-3" />
              Volver al inicio
            </Button>
          </Link>
        </div>
      </div>

      <div className="text-center py-5 text-muted-foreground/40 text-[11px] tracking-[0.12em] uppercase font-title border-t border-border mt-6">— Buen provecho —</div>
    </div>
  )
}
// app/carrito/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Clock, User, Phone, MapPin, Coffee, AlertCircle, CheckCircle, Store, Navigation, CreditCard, ShoppingBag, Trash2, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { useCartStore } from '@/lib/store'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { StripeCheckoutButton } from '@/components/stripe/payment/stripe-checkout-button'
import { convertUSDtoARS, formatUSD } from '@/lib/converter/currency-converter'
import { Branch, branchesService } from '@/lib/api/api-branches'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, getTotalPrice, removeItem, updateQuantity } = useCartStore()
  const [loadingBranches, setLoadingBranches] = useState(true)
  const [branches, setBranches] = useState<Branch[]>([])
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    pickupTime: '',
    branchId: '',
    notes: ''
  })

  const [usdRates, setUsdRates] = useState<{ usdToArs: number; lastUpdated: Date | null }>({
    usdToArs: 0,
    lastUpdated: null,
  })
  const [loadingRate, setLoadingRate] = useState(true)

  useEffect(() => {
    loadBranches()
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

  const loadBranches = async () => {
    try {
      setLoadingBranches(true)
      const data = await branchesService.getAll()
      setBranches(data.branches || [])
      if (data.branches?.length > 0) {
        setFormData(prev => ({ ...prev, branchId: data.branches[0].id }))
      }
    } catch (error) {
      console.error('Error al cargar sucursales:', error)
      toast.error('Error al cargar las sucursales')
    } finally {
      setLoadingBranches(false)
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
  const tax = subtotal * 0.21
  const total = subtotal + tax

  const generateTimeSlots = () => {
    const slots = []
    const now = new Date()
    let hour = now.getHours()
    let minute = Math.ceil(now.getMinutes() / 30) * 30
    
    if (minute === 60) {
      hour++
      minute = 0
    }
    
    for (let i = 0; i < 12; i++) {
      let currentHour = hour + Math.floor((minute + i * 30) / 60)
      let currentMinute = (minute + i * 30) % 60
      
      if (currentHour >= 24) break
      
      const timeStr = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`
      slots.push(timeStr)
    }
    
    return slots
  }

  const selectedBranch = branches.find(b => b.id === formData.branchId)
  const timeSlots = generateTimeSlots()

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background text-foreground font-body pb-8 pt-20">
        <div className="text-center pt-5 pb-12 border-b border-border relative">
          <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[60px] h-[2px] bg-primary" />
          <p className="font-title text-[11px] tracking-[0.25em] text-primary uppercase mb-2">Puerta del Sol</p>
          <h1 className="font-title text-3xl font-normal text-foreground tracking-wide mb-2">Tu Pedido</h1>
          <p className="text-sm italic text-muted-foreground max-w-md mx-auto">Revisá tus productos y finalizá tu compra</p>
        </div>

        <div className="text-center text-border text-sm py-4 border-t border-b border-border">— ✦ —</div>

        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="h-10 w-10 text-primary" />
          </div>
          <h2 className="font-title text-xl font-normal text-foreground mb-2">Carrito vacío</h2>
          <p className="text-sm italic text-muted-foreground mb-6">Agregá productos al carrito para continuar</p>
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
        <h1 className="font-title text-3xl font-normal text-foreground tracking-wide mb-2">Tu Pedido</h1>
        <p className="text-sm italic text-muted-foreground max-w-md mx-auto">Revisá tus productos y finalizá tu compra</p>
      </div>

      <div className="text-center text-border text-sm py-4 border-t border-b border-border">— ✦ —</div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/carrito">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1 h-px bg-border" />
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Formulario */}
          <div>
            <Card className="bg-card border-border rounded-lg pt-4">
              <CardHeader className="pb-3">
                <CardTitle className="font-title text-sm tracking-[0.2em] uppercase text-primary">Datos de contacto</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="customerName" className="font-title text-[10px] tracking-[0.15em] uppercase text-muted-foreground">Nombre completo *</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="customerName"
                      placeholder="Juan Pérez"
                      value={formData.customerName}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                      className="pl-10 bg-background border-border text-foreground placeholder:text-muted-foreground"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customerPhone" className="font-title text-[10px] tracking-[0.15em] uppercase text-muted-foreground">Teléfono / WhatsApp *</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="customerPhone"
                      placeholder="11 1234-5678"
                      value={formData.customerPhone}
                      onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                      className="pl-10 bg-background border-border text-foreground placeholder:text-muted-foreground"
                      required
                    />
                  </div>
                  <p className="text-[11px] italic text-muted-foreground">Te enviaremos un mensaje cuando tu pedido esté listo</p>
                </div>

                {/* Selección de Sucursal */}
                <div className="space-y-3">
                  <Label className="font-title text-[10px] tracking-[0.15em] uppercase text-muted-foreground">Sucursal para retirar *</Label>
                  {loadingBranches ? (
                    <div className="flex items-center justify-center p-6">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    </div>
                  ) : (
                    <div className="grid gap-3">
                      {branches.map((branch) => (
                        <button
                          key={branch.id}
                          type="button"
                          onClick={() => setFormData({ ...formData, branchId: branch.id })}
                          className={cn(
                            "flex items-start gap-3 p-4 rounded-lg border-2 transition-all text-left w-full bg-background",
                            formData.branchId === branch.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          )}
                        >
                          <div className={cn(
                            "h-4 w-4 rounded-full border-2 flex items-center justify-center mt-0.5",
                            formData.branchId === branch.id
                              ? "border-primary bg-primary"
                              : "border-muted-foreground"
                          )}>
                            {formData.branchId === branch.id && (
                              <CheckCircle className="h-2.5 w-2.5 text-white" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="font-title text-sm text-foreground">{branch.name}</p>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                              <MapPin className="h-3 w-3 text-primary" />
                              <span>{branch.address}</span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                              <Clock className="h-3 w-3 text-primary" />
                              <span>{branch.hours}</span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pickupTime" className="font-title text-[10px] tracking-[0.15em] uppercase text-muted-foreground">Hora estimada de retiro</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <select
                      id="pickupTime"
                      value={formData.pickupTime}
                      onChange={(e) => setFormData({ ...formData, pickupTime: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 rounded-md border border-border bg-background text-foreground text-sm"
                    >
                      <option value="">Lo antes posible</option>
                      {timeSlots.map((slot) => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes" className="font-title text-[10px] tracking-[0.15em] uppercase text-muted-foreground">Notas adicionales</Label>
                  <textarea
                    id="notes"
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground text-sm resize-none"
                    placeholder="Alguna preferencia o comentario..."
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Resumen del pedido */}
          <div>
            <Card className="bg-card border-border rounded-lg sticky top-24  pt-4">
              <CardHeader className="pb-3">
                <CardTitle className="font-title text-sm tracking-[0.2em] uppercase text-primary">Resumen del pedido</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                  {items.map((item) => {
                    const currentItemPrice = item.sizePrice ?? item.product.price
                    const currentItemTotal = currentItemPrice * item.quantity
                    return (
                      <div key={`${item.product.id}-${item.size}`} className="flex justify-between text-sm pb-3 border-b border-border/50 last:border-0">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-title text-primary text-[10px]">{item.quantity}x</span>
                            <span className="text-foreground">{item.product.name}</span>
                          </div>
                          {item.size && (
                            <span className="text-muted-foreground text-xs italic">({item.size})</span>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="text-foreground block text-sm">
                            {formatPrice(currentItemTotal)}
                          </span>
                          {!loadingRate && usdRates.usdToArs > 0 && (
                            <span className="text-[10px] text-muted-foreground block">
                              {formatUSDPrice(currentItemTotal)} USD
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                <Separator className="bg-border" />

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <div className="text-right">
                      <span className="text-foreground block">{formatPrice(subtotal)}</span>
                      {!loadingRate && usdRates.usdToArs > 0 && (
                        <span className="text-[10px] text-muted-foreground block">
                          {formatUSDPrice(subtotal)} USD
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">IVA (21%)</span>
                    <div className="text-right">
                      <span className="text-foreground block">{formatPrice(tax)}</span>
                      {!loadingRate && usdRates.usdToArs > 0 && (
                        <span className="text-[10px] text-muted-foreground block">
                          {formatUSDPrice(tax)} USD
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <Separator className="bg-border my-2" />
                  
                  <div className="flex justify-between pt-2">
                    <span className="font-title text-sm text-foreground">Total</span>
                    <div className="text-right">
                      <span className="font-title text-xl text-primary">{formatPrice(total)}</span>
                      {!loadingRate && usdRates.usdToArs > 0 && (
                        <span className="text-[10px] text-muted-foreground block">
                          {formatUSDPrice(total)} USD
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {selectedBranch && (
                  <div className="rounded-lg bg-secondary/30 p-3 border border-border">
                    <div className="flex items-start gap-2">
                      <Store className="h-4 w-4 text-primary mt-0.5" />
                      <div>
                        <p className="font-title text-[10px] tracking-[0.15em] uppercase text-primary">Retirá en:</p>
                        <p className="text-sm text-foreground">{selectedBranch.name}</p>
                        <p className="text-xs text-muted-foreground">{selectedBranch.address}</p>
                      </div>
                    </div>
                  </div>
                )}

                <StripeCheckoutButton
                  className="w-full bg-primary hover:bg-primary/80 text-primary-foreground font-title text-[11px] tracking-[0.15em] uppercase py-6 rounded-md"
                  formData={formData}
                />

                <div className="rounded-lg bg-secondary/30 p-2 text-center border border-border">
                  <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground">
                    <CreditCard className="h-3 w-3 text-primary" />
                    <span>Pago seguro con tarjeta de crédito/débito</span>
                  </div>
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
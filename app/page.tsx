// app/page.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Coffee, MapPin, Clock, Star, ArrowRight, Truck, CreditCard, Leaf, UtensilsCrossed, ChefHat, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { dailyMenuService, DailyMenu } from '@/lib/api/api-menu'
import { productsService } from '@/lib/api/api-products'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import Loading from '@/components/dashboard/Loading'
import { ProductCard } from '@/components/product-card'

interface Product {
  id: string
  name: string
  description: string
  price: number
  category: string
  image: string
  featured: boolean
  published: boolean
}

const features = [
  { icon: Coffee, title: 'Granos Selectos', description: 'Café de origen único tostado artesanalmente' },
  { icon: Star, title: 'Baristas Expertos', description: 'Profesionales apasionados por el café' },
  { icon: Leaf, title: 'Atmósfera Única', description: 'Un espacio acogedor para disfrutar' },
  { icon: Clock, title: 'Servicio Rápido', description: 'Tu pedido listo en minutos' },
]

const testimonials = [
  { quote: 'El mejor café con leche de Buenos Aires. Vengo todos los días antes del trabajo.', author: 'María González', role: 'Cliente frecuente' },
  { quote: 'Los alfajores son increíbles, me recuerdan a los que hacía mi abuela. Calidad premium.', author: 'Carlos Rodríguez', role: 'Palermo' },
  { quote: 'Excelente servicio y ambiente. Perfecto para reuniones de trabajo o simplemente disfrutar.', author: 'Ana Martínez', role: 'Recoleta' },
]

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [todayMenu, setTodayMenu] = useState<DailyMenu | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState('')

  useEffect(() => {
    loadData()
    setCurrentDate(format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es }))
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [productsData, menuData] = await Promise.all([
        productsService.getAll({ published: true }),
        dailyMenuService.getToday()
      ])

      const allProducts = productsData.products || []
      let featured = allProducts.filter((p: Product) => p.featured === true)
      if (featured.length === 0) featured = allProducts.slice(0, 4)
      setFeaturedProducts(featured.slice(0, 4))
      setTodayMenu(menuData.menu || null)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0 }).format(price)
  }

  if (loading) return <Loading />

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1920&h=1080&fit=crop"
            alt="Café"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/85 via-black/70 to-black/60" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto text-center px-4 animate-fade-in">
          <p className="font-cinzel text-[11px] tracking-[0.3em] text-primary uppercase mb-4">
            Puerta del Sol · Buenos Aires
          </p>
          <h1 className="font-cinzel text-4xl md:text-6xl font-normal text-white leading-tight mb-4">
            El café que hace tu día <span className="text-primary italic">mejor</span>
          </h1>
          <p className="text-lg italic text-white/70 max-w-xl mx-auto mb-7">
            Del espresso al filtrado — sabor auténtico en cada taza. Cafés premium y los mejores alfajores argentinos.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/menu">
              <Button className="bg-primary hover:bg-primary/80 text-black font-cinzel text-[11px] tracking-[0.15em] uppercase px-6 py-6 rounded-sm">
                Ver menú
              </Button>
            </Link>
            <Link href="/sucursales">
              <Button variant="outline" className="border-white/30 text-white/70 hover:text-white hover:bg-white/10 font-cinzel text-[11px] tracking-[0.15em] uppercase px-6 py-6 rounded-sm">
                <MapPin className="mr-2 h-3.5 w-3.5" />
                Encontrar sucursal
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Ornament */}
      <div className="text-center text-border text-sm py-4 border-t border-b border-border">
        — ✦ —
      </div>

      {/* Features */}
      <section className="py-12 bg-card border-t border-b border-border">
        <div className="text-center mb-8">
          <p className="font-cinzel text-[10px] tracking-[0.25em] text-primary uppercase mb-2">Por qué elegirnos</p>
          <h2 className="font-cinzel text-2xl md:text-3xl font-normal text-foreground">Tradición y calidad en cada taza</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 border-l border-border">
          {features.map((f, i) => (
            <div key={i} className="p-6 text-center border-r border-b border-border hover:bg-card/50 transition-colors">
              <div className="w-12 h-12 mx-auto mb-3 border border-border rounded flex items-center justify-center text-primary hover:border-primary transition-colors">
                <f.icon size={20} />
              </div>
              <p className="font-cinzel text-xs tracking-[0.1em] uppercase text-foreground mb-1">{f.title}</p>
              <p className="text-sm italic text-muted-foreground">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Ornament */}
      <div className="text-center text-border text-sm py-4 border-t border-b border-border">
        — ✦ —
      </div>

      {/* Menú del Día Preview */}
      {todayMenu && (
        <>
          <section className="py-12 px-4 max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <p className="font-cinzel text-[10px] tracking-[0.25em] text-primary uppercase mb-2">Menú del Día</p>
              <h2 className="font-cinzel text-2xl md:text-3xl font-normal text-foreground">{todayMenu.name}</h2>
              <p className="text-sm italic text-muted-foreground mt-1">{currentDate}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-card/50 rounded-lg">
                <UtensilsCrossed className="h-6 w-6 text-primary mx-auto mb-2" />
                <h3 className="font-cinzel text-xs tracking-wide uppercase mb-2">Primeros</h3>
                <p className="text-sm text-muted-foreground">
                  {todayMenu.starters?.slice(0, 2).map(s => s.name).join(', ')}
                </p>
              </div>
              <div className="text-center p-4 bg-card/50 rounded-lg">
                <ChefHat className="h-6 w-6 text-primary mx-auto mb-2" />
                <h3 className="font-cinzel text-xs tracking-wide uppercase mb-2">Segundos</h3>
                <p className="text-sm text-muted-foreground">
                  {todayMenu.mains?.slice(0, 2).map(m => m.name).join(', ')}
                </p>
              </div>
              <div className="text-center p-4 bg-primary/10 rounded-lg border border-primary/20">
                <p className="font-cinzel text-[10px] tracking-[0.15em] text-primary uppercase mb-1">Menú completo</p>
                <p className="text-2xl font-bold text-primary mb-2">{formatPrice(todayMenu.fullMenuPrice)}</p>
                <Link href="/menu">
                  <Button variant="outline" size="sm" className="text-xs border-border hover:border-primary">
                    Ver más
                  </Button>
                </Link>
              </div>
            </div>
          </section>
          <div className="text-center text-border text-sm py-4 border-t border-b border-border">— ✦ —</div>
        </>
      )}

      {/* Featured Products */}
      <section className="py-12 bg-card px-3">
        <div className="text-center mb-8">
          <p className="font-cinzel text-[10px] tracking-[0.25em] text-primary uppercase mb-2">Destacados</p>
          <h2 className="font-cinzel text-2xl md:text-3xl font-normal text-foreground">Tu café ideal</h2>
          <p className="text-sm italic text-muted-foreground mt-1">Explorá nuestro menú y encontrá el café perfecto</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 border-l border-t border-border">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product as any} variant="compact" />
          ))}
        </div>
        <div className="text-center pt-6">
          <Link href="/menu">
            <Button variant="outline" className="border-border text-muted-foreground hover:text-primary hover:border-primary">
              Ver menú completo <ArrowRight className="ml-2 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-8 bg-background border-t border-b border-border">
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="flex items-start gap-3 p-5 border-r border-border">
            <Truck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-cinzel text-[11px] tracking-[0.1em] uppercase text-foreground mb-1">Delivery gratis</p>
              <p className="text-sm italic text-muted-foreground">En pedidos mayores a $5.000</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-5 border-r border-border">
            <CreditCard className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-cinzel text-[11px] tracking-[0.1em] uppercase text-foreground mb-1">Pago seguro</p>
              <p className="text-sm italic text-muted-foreground">Todas las tarjetas y efectivo</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-5">
            <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-cinzel text-[11px] tracking-[0.1em] uppercase text-foreground mb-1">5 sucursales</p>
              <p className="text-sm italic text-muted-foreground">En toda Buenos Aires</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-12 bg-card">
        <div className="text-center mb-8">
          <p className="font-cinzel text-[10px] tracking-[0.25em] text-primary uppercase mb-2">Reseñas</p>
          <h2 className="font-cinzel text-2xl md:text-3xl font-normal text-foreground">Lo que dicen nuestros clientes</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 border-l border-t border-border">
          {testimonials.map((t, i) => (
            <div key={i} className="p-5 border-r border-b border-border">
              <div className="flex gap-0.5 mb-2 text-primary text-xs">
                {[...Array(5)].map((_, s) => <Star key={s} className="h-3 w-3 fill-primary text-primary" />)}
              </div>
              <p className="text-sm italic text-muted-foreground leading-relaxed mb-3">"{t.quote}"</p>
              <div className="h-px bg-border mb-3" />
              <p className="font-cinzel text-[11px] tracking-wide text-foreground mb-0.5">{t.author}</p>
              <p className="text-xs italic text-muted-foreground/70">{t.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 text-center relative border-t border-border">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-0.5 bg-primary" />
        <p className="font-cinzel text-[10px] tracking-[0.25em] text-primary uppercase mb-2">¿Listo para disfrutar?</p>
        <h2 className="font-cinzel text-2xl md:text-3xl font-normal text-foreground mb-2">Hacé tu pedido online</h2>
        <p className="text-sm italic text-muted-foreground mb-6">Retiralo en la sucursal más cercana o pedí delivery.</p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link href="/menu">
            <Button className="bg-primary hover:bg-primary/80 text-black font-cinzel text-[11px] tracking-[0.15em] uppercase px-6 rounded-sm">
              Pedir ahora
            </Button>
          </Link>
          <Link href="/mesas">
            <Button variant="outline" className="border-border text-muted-foreground hover:text-primary hover:border-primary font-cinzel text-[11px] tracking-[0.15em] uppercase px-6 rounded-sm">
              Ver mesas disponibles
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer ornament */}
      <div className="text-center py-4 text-muted-foreground/40 text-[10px] tracking-[0.2em] uppercase font-cinzel border-t border-border">
        — Buen provecho · Puerta del Sol —
      </div>
    </div>
  )
}
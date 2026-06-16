// app/menu/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Soup,
  IceCream,
  GlassWater,
  Ham,
  ChevronLeft,
  ChevronRight,
  UtensilsCrossed
} from 'lucide-react'
import { dailyMenuService, DailyMenu } from '@/lib/api/api-menu'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import Loading from '@/components/dashboard/Loading'

const sectionIcons = {
  starters: Soup,
  mains: Ham,
  desserts: IceCream,
  drinks: GlassWater
}

const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']

export default function MenuPage() {
  const [menus, setMenus] = useState<DailyMenu[]>([])
  const [loading, setLoading] = useState(true)
  const [currentMenuIndex, setCurrentMenuIndex] = useState(0)
  const [currentDate, setCurrentDate] = useState('')

  useEffect(() => {
    loadMenus()
    setCurrentDate(format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es }))
  }, [])

  const loadMenus = async () => {
    try {
      setLoading(true)
      const response = await dailyMenuService.getByDate(format(new Date(), 'yyyy-MM-dd'))

      if (response.menus && Array.isArray(response.menus) && response.menus.length > 0) {
        setMenus(response.menus)
      } else if (response.menu) {
        setMenus([response.menu])
      } else {
        setMenus([])
      }
    } catch (error) {
      console.error('Error loading menus:', error)
      setMenus([])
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

  const nextMenu = () => {
    if (menus.length > 1 && currentMenuIndex < menus.length - 1) {
      setCurrentMenuIndex(prev => prev + 1)
    }
  }

  const prevMenu = () => {
    if (menus.length > 1 && currentMenuIndex > 0) {
      setCurrentMenuIndex(prev => prev - 1)
    }
  }

  const currentMenu = menus[currentMenuIndex]

  if (loading) return <Loading />

  if (menus.length === 0) {
    return (
      <div className="min-h-screen bg-background text-foreground font-body">
        <div className="text-center pt-20 pb-12 border-b border-border relative">
          <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[60px] h-[2px] bg-primary" />
          <p className="font-title text-[11px] tracking-[0.25em] text-primary uppercase mb-2">Puerta del Sol</p>
          <h1 className="font-title text-3xl font-normal text-foreground tracking-wide mb-2">Menú del Día</h1>
          <p className="text-sm italic text-muted-foreground">{currentDate}</p>
        </div>
        <div className="text-center text-border text-sm py-4 border-t border-b border-border">— ✦ —</div>
        <div className="text-center py-16 px-4">
          <div className="text-border text-lg tracking-[8px] mb-6">✦</div>
          <p className="text-xl text-foreground mb-3">No hay menú disponible para hoy</p>
          <p className="text-sm text-muted-foreground">Te invitamos a visitarnos para conocer nuestros platos del día</p>
          <div className="text-border text-lg tracking-[8px] mt-6">✦</div>
        </div>
        <div className="text-center py-5 text-muted-foreground/40 text-[11px] tracking-[0.12em] uppercase font-title border-t border-border">— Buen provecho —</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-8 pt-20">
      {/* Hero */}
      <div className="text-center pt-5 pb-12 border-b border-border relative">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[60px] h-[2px] bg-primary" />
        <p className="font-title text-[11px] tracking-[0.25em] text-primary uppercase mb-2">Puerta del Sol</p>
        <h1 className="font-title text-3xl font-normal text-foreground tracking-wide mb-2">Menú del Día</h1>
        <p className="text-sm italic text-muted-foreground">{currentDate}</p>
      </div>

      <div className="text-center text-border text-sm py-4 border-t border-b border-border">— ✦ —</div>

      {/* Selector de menú */}
      {menus.length > 1 && (
        <div className="flex items-center justify-center gap-4 my-4">
          <button
            onClick={prevMenu}
            disabled={currentMenuIndex === 0}
            className="w-8 h-8 rounded-full bg-card border border-border text-muted-foreground flex items-center justify-center transition-all hover:bg-primary hover:text-white hover:border-primary disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex gap-2">
            {menus.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentMenuIndex(idx)}
                className={`h-2 rounded-full transition-all ${idx === currentMenuIndex ? 'w-5 bg-primary' : 'w-2 bg-border'}`}
              />
            ))}
          </div>
          <button
            onClick={nextMenu}
            disabled={currentMenuIndex === menus.length - 1}
            className="w-8 h-8 rounded-full bg-card border border-border text-muted-foreground flex items-center justify-center transition-all hover:bg-primary hover:text-white hover:border-primary disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}

      {/* Nombre del menú actual */}
      {menus.length > 1 && (
        <div className="text-center my-2 flex items-center justify-center gap-2 font-title text-xs tracking-[0.1em] text-primary uppercase">
          <UtensilsCrossed size={14} />
          <span>{currentMenu.name}</span>
        </div>
      )}

      {/* Precios */}
      <div className="grid grid-cols-1 md:grid-cols-2 border border-border rounded mx-4 mt-4 overflow-hidden">
        <div className="text-center p-4 bg-card hover:bg-card/80 transition-colors">
          <p className="font-title text-[11px] tracking-[0.15em] uppercase text-muted-foreground mb-1">Menú completo</p>
          <p className="font-title text-2xl font-bold text-primary mb-1">
            {formatPrice(currentMenu.fullMenuPrice).replace('ARS', '').trim()}<span className="text-base">.00</span>
          </p>
          <p className="text-xs italic text-muted-foreground/70">Primero · Segundo<br />Postre · Bebida · Pan</p>
        </div>
        <div className="text-center p-4 bg-card hover:bg-card/80 transition-colors border-t md:border-t-0 md:border-l border-border">
          <p className="font-title text-[11px] tracking-[0.15em] uppercase text-muted-foreground mb-1">Medio menú</p>
          <p className="font-title text-2xl font-bold text-primary mb-1">
            {formatPrice(currentMenu.halfMenuPrice).replace('ARS', '').trim()}<span className="text-base">.00</span>
          </p>
          <p className="text-xs italic text-muted-foreground/70">Primero · Bebida<br />Pan · Postre o café</p>
        </div>
      </div>

      {/* Cuerpo del menú */}
      <div className="px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentMenuIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Primeros Platos */}
            {currentMenu.starters && currentMenu.starters.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex-1 h-px bg-border" />
                  <Soup className="text-primary" size={16} />
                  <span className="font-title text-[11px] tracking-[0.2em] uppercase text-primary whitespace-nowrap">Primeros platos</span>
                  <div className="flex-1 h-px bg-border" />
                </div>
                <div className="space-y-0">
                  {currentMenu.starters.map((item, idx) => (
                    <div key={idx} className="flex items-baseline gap-2 py-2 border-b border-border/50 last:border-none group">
                      <span className="font-title text-[10px] text-primary min-w-[18px] opacity-70">{romanNumerals[idx] || idx + 1}</span>
                      <span className="flex-1 text-[15px] font-medium text-foreground group-hover:text-primary/80 transition-colors">
                        {item.name}
                        {item.description && <span className="block text-sm italic text-muted-foreground mt-0.5">{item.description}</span>}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Segundos Platos */}
            {currentMenu.mains && currentMenu.mains.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex-1 h-px bg-border" />
                  <Ham className="text-primary" size={16} />
                  <span className="font-title text-[11px] tracking-[0.2em] uppercase text-primary whitespace-nowrap">Segundos platos</span>
                  <div className="flex-1 h-px bg-border" />
                </div>
                <div className="space-y-0">
                  {currentMenu.mains.map((item, idx) => (
                    <div key={idx} className="flex items-baseline gap-2 py-2 border-b border-border/50 last:border-none group">
                      <span className="font-title text-[10px] text-primary min-w-[18px] opacity-70">{romanNumerals[idx] || idx + 1}</span>
                      <span className="flex-1 text-[15px] font-medium text-foreground group-hover:text-primary/80 transition-colors">
                        {item.name}
                        {item.description && <span className="block text-sm italic text-muted-foreground mt-0.5">{item.description}</span>}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Postres */}
            {currentMenu.desserts && currentMenu.desserts.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex-1 h-px bg-border" />
                  <IceCream className="text-primary" size={16} />
                  <span className="font-title text-[11px] tracking-[0.2em] uppercase text-primary whitespace-nowrap">Postres</span>
                  <div className="flex-1 h-px bg-border" />
                </div>
                <div className="space-y-0">
                  {currentMenu.desserts.map((item, idx) => (
                    <div key={idx} className="flex items-baseline gap-2 py-2 border-b border-border/50 last:border-none group">
                      <span className="font-title text-[10px] text-primary min-w-[18px] opacity-70">{romanNumerals[idx] || idx + 1}</span>
                      <span className="flex-1 text-[15px] font-medium text-foreground group-hover:text-primary/80 transition-colors">
                        {item.name}
                        {item.description && <span className="block text-sm italic text-muted-foreground mt-0.5">{item.description}</span>}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bebidas */}
            {currentMenu.drinks && currentMenu.drinks.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex-1 h-px bg-border" />
                  <GlassWater className="text-primary" size={16} />
                  <span className="font-title text-[11px] tracking-[0.2em] uppercase text-primary whitespace-nowrap">Bebidas</span>
                  <div className="flex-1 h-px bg-border" />
                </div>
                <div className="space-y-0">
                  {currentMenu.drinks.map((item, idx) => (
                    <div key={idx} className="flex items-baseline gap-2 py-2 border-b border-border/50 last:border-none group">
                      <span className="font-title text-[10px] text-primary min-w-[18px] opacity-70">·</span>
                      <span className="flex-1 text-[15px] font-medium text-foreground group-hover:text-primary/80 transition-colors">
                        {item.name}
                        {item.description && <span className="block text-sm italic text-muted-foreground mt-0.5">{item.description}</span>}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer Note */}
        <div className="mt-6 p-4 border border-border rounded bg-card">
          <p className="font-title text-[10px] tracking-[0.18em] uppercase text-primary mb-2">Información</p>
          <ul className="space-y-1">
            <li className="text-[12.5px] italic text-muted-foreground flex items-start gap-1.5"><span className="text-primary">·</span> Platos elaborados con ingredientes frescos de mercado</li>
            <li className="text-[12.5px] italic text-muted-foreground flex items-start gap-1.5"><span className="text-primary">·</span> Consultá por opciones vegetarianas y sin TACC</li>
            <li className="text-[12.5px] italic text-muted-foreground flex items-start gap-1.5"><span className="text-primary">·</span> El pan es artesanal, horneado diariamente</li>
            <li className="text-[12.5px] italic text-muted-foreground flex items-start gap-1.5"><span className="text-primary">·</span> Precios incluyen IVA · No se admiten cambios de selección</li>
          </ul>
        </div>
      </div>

      <div className="text-center pt-5 pb-3 text-muted-foreground/40 text-[11px] tracking-[0.12em] uppercase font-title border-t border-border mt-6">— Buen provecho —</div>
    </div>
  )
}
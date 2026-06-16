'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft, 
  Edit, 
  Calendar, 
  Package, 
  CreditCard, 
  Infinity, 
  Clock, 
  CalendarDays,
  CheckCircle,
  XCircle,
  Soup,
  Ham,
  IceCream,
  GlassWater
} from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { toast } from 'sonner'
import { dailyMenuService, DailyMenu } from '@/lib/api/api-menu'
import Loading from '@/components/dashboard/Loading'

// Días de la semana
const daysOfWeek = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

export default function ViewMenuPage() {
  const params = useParams()
  const router = useRouter()
  const [menu, setMenu] = useState<DailyMenu | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMenu()
  }, [])

  const loadMenu = async () => {
    try {
      const response = await dailyMenuService.getById(params.id as string)
      setMenu(response.menu)
    } catch (error) {
      console.error('Error loading menu:', error)
      toast.error('Error al cargar el menú')
      router.push('/dashboard/menu')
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

  // Renderizar disponibilidad
  const renderAvailability = () => {
    if (!menu) return null

    if (menu.alwaysAvailable) {
      return (
        <div className="p-4 bg-purple-500/10 rounded-lg border border-purple-500/20">
          <div className="flex items-center gap-3">
            <Infinity className="h-8 w-8 text-purple-400" />
            <div>
              <h3 className="text-white font-medium">Siempre disponible</h3>
              <p className="text-white/50 text-sm">Este menú está disponible todos los días</p>
            </div>
          </div>
        </div>
      )
    }

    if (menu.selectionMode === 'specific' && menu.selectedDates?.length > 0) {
      const dates = menu.selectedDates.map(d => new Date(d)).sort((a, b) => a.getTime() - b.getTime())
      return (
        <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
          <div className="flex items-center gap-3 mb-3">
            <Calendar className="h-8 w-8 text-blue-400" />
            <div>
              <h3 className="text-white font-medium">Fechas específicas</h3>
              <p className="text-white/50 text-sm">{dates.length} fecha(s) seleccionada(s)</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {dates.map((date, idx) => (
              <Badge key={idx} variant="outline" className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                {format(date, "EEEE dd/MM/yyyy", { locale: es })}
              </Badge>
            ))}
          </div>
        </div>
      )
    }

    if (menu.selectionMode === 'weekly' && menu.selectedWeekDays?.length > 0) {
      const days = menu.selectedWeekDays.sort((a, b) => a - b)
      return (
        <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/20">
          <div className="flex items-center gap-3 mb-3">
            <Clock className="h-8 w-8 text-green-400" />
            <div>
              <h3 className="text-white font-medium">Días de la semana</h3>
              <p className="text-white/50 text-sm">{days.length} día(s) a la semana</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {days.map((day, idx) => (
              <Badge key={idx} variant="outline" className="bg-green-500/20 text-green-300 border-green-500/30">
                {daysOfWeek[day]}
              </Badge>
            ))}
          </div>
        </div>
      )
    }

    return (
      <div className="p-4 bg-gray-500/10 rounded-lg border border-gray-500/20">
        <div className="flex items-center gap-3">
          <XCircle className="h-8 w-8 text-gray-400" />
          <div>
            <h3 className="text-white font-medium">Sin disponibilidad configurada</h3>
            <p className="text-white/50 text-sm">Este menú no está programado para ninguna fecha</p>
          </div>
        </div>
      </div>
    )
  }

  if (loading) return <Loading />

  if (!menu) return null

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="text-white/60 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          <div>
            <h1 className="text-2xl font-light text-white">
              {menu.name} <span className="text-amber-400 font-medium italic">del día</span>
            </h1>
            {menu.description && (
              <p className="text-white/40 text-sm mt-1">{menu.description}</p>
            )}
          </div>
        </div>
        <Button
          onClick={() => router.push(`/dashboard/menu/${menu.id}/edit`)}
          className="bg-amber-500 hover:bg-amber-600 text-white"
        >
          <Edit className="h-4 w-4 mr-2" />
          Editar Menú
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna principal - Contenido del menú */}
        <div className="lg:col-span-2 space-y-6">
          {/* Precios */}
          <Card className="bg-gray-900/40 border-white/10">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-amber-400" />
                Precios
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-800/50 rounded-lg text-center">
                  <p className="text-white/50 text-sm mb-1">Menú Completo</p>
                  <p className="text-3xl font-bold text-amber-400">{formatPrice(menu.fullMenuPrice)}</p>
                  <p className="text-white/30 text-xs mt-2">
                    Incluye: primero, segundo, postre, bebida, pan
                  </p>
                </div>
                <div className="p-4 bg-gray-800/50 rounded-lg text-center">
                  <p className="text-white/50 text-sm mb-1">Medio Menú</p>
                  <p className="text-3xl font-bold text-amber-400">{formatPrice(menu.halfMenuPrice)}</p>
                  <p className="text-white/30 text-xs mt-2">
                    Incluye: primero, bebida, pan, postre/café
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Primeros Platos */}
          {menu.starters && menu.starters.length > 0 && (
            <Card className="bg-gray-900/40 border-white/10">
              <CardHeader>
                <CardTitle className="text-white text-lg flex items-center gap-2">
                  <span className="text-2xl"><Soup className="h-4 w-4" /></span>
                  Primeros Platos
                  <Badge variant="outline" className="ml-2 text-white/40">
                    {menu.starters.length} items
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {menu.starters.map((item, idx) => (
                    <div key={idx} className="p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800/70 transition-colors">
                      <p className="text-white font-medium">{item.name}</p>
                      {item.description && (
                        <p className="text-white/50 text-sm mt-1 line-clamp-2">{item.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Segundos Platos */}
          {menu.mains && menu.mains.length > 0 && (
            <Card className="bg-gray-900/40 border-white/10">
              <CardHeader>
                <CardTitle className="text-white text-lg flex items-center gap-2">
                  <span className="text-2xl"><Ham className="h-4 w-4" /></span>
                  Segundos Platos
                  <Badge variant="outline" className="ml-2 text-white/40">
                    {menu.mains.length} items
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {menu.mains.map((item, idx) => (
                    <div key={idx} className="p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800/70 transition-colors">
                      <p className="text-white font-medium">{item.name}</p>
                      {item.description && (
                        <p className="text-white/50 text-sm mt-1 line-clamp-2">{item.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Postres */}
          {menu.desserts && menu.desserts.length > 0 && (
            <Card className="bg-gray-900/40 border-white/10">
              <CardHeader>
                <CardTitle className="text-white text-lg flex items-center gap-2">
                  <span className="text-2xl"><IceCream className="h-4 w-4" /></span>
                  Postres
                  <Badge variant="outline" className="ml-2 text-white/40">
                    {menu.desserts.length} items
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {menu.desserts.map((item, idx) => (
                    <div key={idx} className="p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800/70 transition-colors">
                      <p className="text-white font-medium">{item.name}</p>
                      {item.description && (
                        <p className="text-white/50 text-sm mt-1 line-clamp-2">{item.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Bebidas */}
          {menu.drinks && menu.drinks.length > 0 && (
            <Card className="bg-gray-900/40 border-white/10">
              <CardHeader>
                <CardTitle className="text-white text-lg flex items-center gap-2">
                  <span className="text-2xl"><GlassWater className="h-4 w-4" /></span>
                  Bebidas
                  <Badge variant="outline" className="ml-2 text-white/40">
                    {menu.drinks.length} items
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {menu.drinks.map((item, idx) => (
                    <div key={idx} className="p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800/70 transition-colors">
                      <p className="text-white font-medium">{item.name}</p>
                      {item.description && (
                        <p className="text-white/50 text-sm mt-1 line-clamp-2">{item.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar - Estado y Disponibilidad */}
        <div className="lg:col-span-1 space-y-6">
          {/* Disponibilidad */}
          <Card className="bg-gray-900/40 border-white/10">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-amber-400" />
                Disponibilidad
              </CardTitle>
            </CardHeader>
            <CardContent>
              {renderAvailability()}
            </CardContent>
          </Card>

          {/* Estado del menú */}
          <Card className="bg-gray-900/40 border-white/10">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <Package className="h-5 w-5 text-amber-400" />
                Estado
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                <span className="text-white/70">Estado</span>
                <div className="flex items-center gap-2">
                  {menu.isActive ? (
                    <CheckCircle className="h-4 w-4 text-green-400" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-400" />
                  )}
                  <Badge className={menu.isActive ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}>
                    {menu.isActive ? 'Activo' : 'Inactivo'}
                  </Badge>
                </div>
              </div>
              <div className="p-3 bg-gray-800/50 rounded-lg">
                <p className="text-white/50 text-xs mb-1">Creado</p>
                <p className="text-white text-sm">
                  {format(new Date(menu.createdAt), "EEEE dd/MM/yyyy 'a las' HH:mm", { locale: es })}
                </p>
              </div>
              <div className="p-3 bg-gray-800/50 rounded-lg">
                <p className="text-white/50 text-xs mb-1">Última actualización</p>
                <p className="text-white text-sm">
                  {format(new Date(menu.updatedAt), "EEEE dd/MM/yyyy 'a las' HH:mm", { locale: es })}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Resumen rápido */}
          <Card className="bg-gray-900/40 border-white/10">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <Package className="h-5 w-5 text-amber-400" />
                Resumen
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                  <p className="text-2xl font-bold text-amber-400">{menu.starters?.length || 0}</p>
                  <p className="text-white/50 text-xs">Primeros Platos</p>
                </div>
                <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                  <p className="text-2xl font-bold text-amber-400">{menu.mains?.length || 0}</p>
                  <p className="text-white/50 text-xs">Segundos Platos</p>
                </div>
                <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                  <p className="text-2xl font-bold text-amber-400">{menu.desserts?.length || 0}</p>
                  <p className="text-white/50 text-xs">Postres</p>
                </div>
                <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                  <p className="text-2xl font-bold text-amber-400">{menu.drinks?.length || 0}</p>
                  <p className="text-white/50 text-xs">Bebidas</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
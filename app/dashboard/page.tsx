'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DollarSign,
  ShoppingBag,
  Users,
  ArrowUpRight,
  Receipt,
  Coffee,
  Calendar,
  BarChart3,
  PieChart,
  Plus,
  Package,
  QrCode,
  History,
  TrendingUp,
  Wifi,
  WifiOff,
  RefreshCw
} from 'lucide-react'
import Link from 'next/link'
import { getSalesStatsAPI } from '@/lib/api/api-sales'
import { useSocket } from '@/hooks/useSocket'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell
} from 'recharts'
import { productsService } from '@/lib/api/api-products'
import { usersService } from '@/lib/api/api-users'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { handleRefreshToken } from '@/features/auth/api/refresh-token'
import Loading from '@/components/dashboard/Loading'

const paymentMethodColors = {
  CASH: '#22c55e',
  CARD: '#3b82f6',
  QR: '#f59e0b',
  TRANSFER: '#8b5cf6'
}

const paymentMethodLabels = {
  CASH: 'Efectivo',
  CARD: 'Tarjeta',
  QR: 'QR',
  TRANSFER: 'Transferencia'
}

// Custom Tooltip para el gráfico de área
const CustomAreaTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const value = payload[0].value
    const formattedValue = new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(value)

    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-3">
        <p className="text-white/60 text-xs mb-1">{label}</p>
        <p className="text-amber-400 font-bold text-sm">{formattedValue}</p>
      </div>
    )
  }
  return null
}

// Custom Tooltip para el gráfico de pastel
const CustomPieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    const formattedValue = new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(data.value)

    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-3">
        <p className="text-white font-medium text-sm">{data.name}</p>
        <p className="text-amber-400 text-xs mt-1">{formattedValue}</p>
      </div>
    )
  }
  return null
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalSales: 0,
    totalRevenue: 0,
    averageTicket: 0,
    topProducts: [] as any[],
    chartData: [] as { date: string; total: number; count: number }[],
    paymentMethods: {} as Record<string, number>
  })
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week')
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  // WebSocket
  const { isConnected, subscribe, events } = useSocket()

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true)
      const [productsData, usersData, salesStats] = await Promise.all([
        productsService.getAll(),
        usersService.getAll({}),
        getSalesStatsAPI(period)
      ])

      setStats({
        totalProducts: productsData.products?.length || 0,
        totalUsers: usersData.users?.length || 0,
        totalSales: salesStats.stats?.totalSales || 0,
        totalRevenue: salesStats.stats?.totalRevenue || 0,
        averageTicket: salesStats.stats?.averageTicket || 0,
        topProducts: salesStats.stats?.topProducts || [],
        chartData: salesStats.stats?.chartData || [],
        paymentMethods: salesStats.stats?.paymentMethods || {}
      })
      setLastUpdate(new Date())
    } catch (error) {
      console.error('Error al cargar dashboard:', error)
    } finally {
      setLoading(false)
    }
  }, [period])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  // Suscribirse a eventos de WebSocket para actualizaciones en tiempo real
  useEffect(() => {
    if (!subscribe) return

    // Cuando se crea una nueva venta
    const handleNewSale = () => {
      console.log('💰 Nueva venta detectada, actualizando dashboard...')
      loadDashboardData()
    }

    // Cuando se actualiza una venta
    const handleUpdateSale = () => {
      console.log('🔄 Venta actualizada, actualizando dashboard...')
      loadDashboardData()
    }

    // Cuando se crea un nuevo producto
    const handleNewProduct = () => {
      console.log('📦 Nuevo producto detectado, actualizando dashboard...')
      loadDashboardData()
    }

    // Cuando se actualiza un producto
    const handleUpdateProduct = () => {
      console.log('🔄 Producto actualizado, actualizando dashboard...')
      loadDashboardData()
    }

    // Cuando se crea un nuevo usuario
    const handleNewUser = () => {
      console.log('👤 Nuevo usuario detectado, actualizando dashboard...')
      loadDashboardData()
    }

    // Cuando se actualiza un usuario
    const handleUpdateUser = () => {
      console.log('🔄 Usuario actualizado, actualizando dashboard...')
      loadDashboardData()
    }

    const unsubscribeNewSale = subscribe(events.NEW_SALE, handleNewSale)
    const unsubscribeUpdateSale = subscribe(events.UPDATE_SALE, handleUpdateSale)
    const unsubscribeNewProduct = subscribe(events.NEW_PRODUCT, handleNewProduct)
    const unsubscribeUpdateProduct = subscribe(events.UPDATE_PRODUCT, handleUpdateProduct)
    const unsubscribeNewUser = subscribe(events.NEW_USER, handleNewUser)
    const unsubscribeUpdateUser = subscribe(events.UPDATE_USER, handleUpdateUser)

    return () => {
      unsubscribeNewSale()
      unsubscribeUpdateSale()
      unsubscribeNewProduct()
      unsubscribeUpdateProduct()
      unsubscribeNewUser()
      unsubscribeUpdateUser()
    }
  }, [subscribe, events, loadDashboardData])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const periodLabels = {
    week: 'Última semana',
    month: 'Último mes',
    year: 'Último año'
  }

  // Preparar datos para el gráfico de pastel con formato más limpio
  const pieData = Object.entries(stats.paymentMethods).map(([key, value]) => ({
    name: paymentMethodLabels[key as keyof typeof paymentMethodLabels],
    value: value,
    color: paymentMethodColors[key as keyof typeof paymentMethodColors],
    percentage: stats.totalRevenue > 0 ? (value / stats.totalRevenue) * 100 : 0
  })).filter(item => item.value > 0)

  // Formatear fechas para mostrar más legibles
  const formattedChartData = stats.chartData.map(item => ({
    ...item,
    date: item.date.split('-').slice(1, 3).join('/')
  }))

  const hasChartData = stats.chartData.length > 0
  const hasMultiplePoints = stats.chartData.length > 1

  if (loading && stats.totalRevenue === 0) {
    return (
      <Loading />
    )
  }

  return (
    <div className="p-6">
      <PageHeader
        title="Dashboard"
        highlightedWord='board'
        description="Bienvenido al panel de administración del bar"
        actions={[
          {
            label: isConnected ? "Tiempo real" : "Reconectando...",
            icon: isConnected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />,
            onClick: () => { },
            disabled: true,
            variant: 'outline'
          },
        ]}
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-white/10 hover:border-amber-500/30 transition-all">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Ventas totales</p>
                <p className="text-white font-bold text-2xl">{stats.totalSales}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                <Receipt className="h-5 w-5 text-green-400" />
              </div>
            </div>
            <p className="text-white/30 text-xs mt-2">{periodLabels[period]}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-white/10 hover:border-amber-500/30 transition-all">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Ingresos totales</p>
                <p className="text-white font-bold text-2xl">{formatPrice(stats.totalRevenue)}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-amber-400" />
              </div>
            </div>
            <p className="text-white/30 text-xs mt-2">Ticket promedio: {formatPrice(stats.averageTicket)}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-white/10 hover:border-amber-500/30 transition-all">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Productos</p>
                <p className="text-white font-bold text-2xl">{stats.totalProducts}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <ShoppingBag className="h-5 w-5 text-blue-400" />
              </div>
            </div>
            <Link href="/dashboard/products">
              <Button variant="ghost" size="sm" className="mt-2 text-blue-400 hover:text-blue-300 p-0 h-auto hover:bg-transparent cursor-pointer">
                Gestionar
                <ArrowUpRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-white/10 hover:border-amber-500/30 transition-all">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/50 text-sm">Usuarios</p>
                <p className="text-white font-bold text-2xl">{stats.totalUsers}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Users className="h-5 w-5 text-purple-400" />
              </div>
            </div>
            <Link href="/dashboard/users">
              <Button variant="ghost" size="sm" className="mt-2 text-purple-400 hover:text-purple-300 p-0 h-auto hover:bg-transparent cursor-pointer">
                Gestionar
                <ArrowUpRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Period Selector */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={period === 'week' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setPeriod('week')}
          className={period === 'week' ? 'bg-amber-500 hover:bg-amber-600 text-gray-900' : 'border-white/20 text-white/70 hover:bg-white/10'}
        >
          <Calendar className="h-4 w-4 mr-2" />
          Última semana
        </Button>
        <Button
          variant={period === 'month' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setPeriod('month')}
          className={period === 'month' ? 'bg-amber-500 hover:bg-amber-600 text-gray-900' : 'border-white/20 text-white/70 hover:bg-white/10'}
        >
          <Calendar className="h-4 w-4 mr-2" />
          Último mes
        </Button>
        <Button
          variant={period === 'year' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setPeriod('year')}
          className={period === 'year' ? 'bg-amber-500 hover:bg-amber-600 text-gray-900' : 'border-white/20 text-white/70 hover:bg-white/10'}
        >
          <Calendar className="h-4 w-4 mr-2" />
          Último año
        </Button>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Line/Area Chart */}
        <Card className="lg:col-span-2 bg-gray-800/50 border-white/10">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-500/10">
                  <TrendingUp className="h-4 w-4 text-amber-400" />
                </div>
                <h3 className="text-white font-medium text-sm">Evolución de ventas</h3>
              </div>
              <p className="text-white/30 text-xs">{periodLabels[period]}</p>
            </div>
            <div className="h-[280px] w-full">
              {hasChartData ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={formattedChartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#fbbf24" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis
                      dataKey="date"
                      stroke="#ffffff40"
                      tick={{ fill: '#ffffff40', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      angle={hasMultiplePoints ? -45 : 0}
                      textAnchor="end"
                      height={hasMultiplePoints ? 50 : 25}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      stroke="#ffffff40"
                      tick={{ fill: '#ffffff40', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                      width={45}
                    />
                    <Tooltip content={<CustomAreaTooltip />} cursor={{ stroke: '#fbbf24', strokeWidth: 1, strokeDasharray: '4 4' }} />
                    <Area
                      type="monotone"
                      dataKey="total"
                      stroke="#fbbf24"
                      strokeWidth={2}
                      fill="url(#colorTotal)"
                      dot={{ r: 3, fill: '#fbbf24', stroke: '#fbbf24', strokeWidth: 2 }}
                      activeDot={{ r: 5, fill: '#fbbf24', stroke: '#fff', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="h-10 w-10 text-white/20 mx-auto mb-2" />
                    <p className="text-white/40 text-sm">No hay datos suficientes</p>
                    <p className="text-white/20 text-xs mt-1">Realiza más ventas para ver la evolución</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Pie Chart - Payment Methods */}
        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 rounded-lg bg-amber-500/10">
                <PieChart className="h-4 w-4 text-amber-400" />
              </div>
              <h3 className="text-white font-medium text-sm">Métodos de pago</h3>
            </div>
            <div className="h-[240px] w-full">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                  </RePieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <PieChart className="h-10 w-10 text-white/20 mx-auto mb-2" />
                    <p className="text-white/40 text-sm">No hay datos disponibles</p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-3 mt-4 pt-2 border-t border-white/10">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-white/50 text-xs">{item.name}</span>
                  <span className="text-white/30 text-[10px]">{item.percentage.toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Products and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-5">
            <h3 className="text-white font-medium text-sm mb-4">Productos Más Vendidos</h3>
            {stats.topProducts.length > 0 ? (
              <div className="space-y-2">
                {stats.topProducts.map((product, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 bg-gray-900/30 rounded-lg hover:bg-gray-900/50 transition-all">
                    <div className="flex items-center gap-2">
                      <span className="text-white/30 text-xs font-mono w-6">{idx + 1}</span>
                      <div>
                        <p className="text-white text-sm font-medium">{product.product?.name || 'Producto'}</p>
                        <p className="text-white/40 text-xs">{product.quantity} unidades</p>
                      </div>
                    </div>
                    <p className="text-amber-400 text-sm font-medium">{formatPrice(product.revenue)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Package className="h-10 w-10 text-white/20 mx-auto mb-2" />
                <p className="text-white/40 text-sm">No hay productos vendidos</p>
                <Link href="/dashboard/products/new">
                  <Button variant="link" className="text-amber-400 text-sm mt-1 p-0">
                    Agregar productos
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="bg-gray-800/50 border-white/10">
          <CardContent className="p-5">
            <h3 className="text-white font-medium text-sm mb-4">Acciones Rápidas</h3>
            <div className="space-y-2 flex flex-col gap-1">
              <Link href="/dashboard/products/new">
                <Button className="w-full bg-amber-500 hover:bg-amber-600 text-gray-900 h-10">
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Producto
                </Button>
              </Link>
              <Link href="/dashboard/orders">
                <Button variant="outline" className="w-full border-white/20 text-white/80 hover:text-white hover:bg-white/10 h-10">
                  <History className="h-4 w-4 mr-2" />
                  Ver Pedidos
                </Button>
              </Link>
              <Link href="/dashboard/validate-qr">
                <Button variant="outline" className="w-full border-white/20 text-white/80 hover:text-white hover:bg-white/10 h-10">
                  <QrCode className="h-4 w-4 mr-2" />
                  Validar QR / Entregar
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
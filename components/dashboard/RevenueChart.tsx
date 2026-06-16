'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

const data = [
  { name: 'Ene', ventas: 4000, ingresos: 2400 },
  { name: 'Feb', ventas: 3000, ingresos: 1398 },
  { name: 'Mar', ventas: 5000, ingresos: 3800 },
  { name: 'Abr', ventas: 2780, ingresos: 3908 },
  { name: 'May', ventas: 6890, ingresos: 4800 },
  { name: 'Jun', ventas: 8390, ingresos: 5800 },
  { name: 'Jul', ventas: 7490, ingresos: 4300 },
  { name: 'Ago', ventas: 8490, ingresos: 6300 },
  { name: 'Sep', ventas: 9490, ingresos: 7300 },
  { name: 'Oct', ventas: 10490, ingresos: 8300 },
  { name: 'Nov', ventas: 11490, ingresos: 9300 },
  { name: 'Dic', ventas: 12490, ingresos: 10300 },
]

export default function RevenueChart() {
  const [timeRange, setTimeRange] = useState('6m')

  return (
    <Card className="bg-white/10 backdrop-blur-lg border-white/20">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-white">Resumen de Ventas</CardTitle>
          <p className="text-sm text-white/70 mt-1">Ingresos y transacciones</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={timeRange === '1m' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setTimeRange('1m')}
            className={timeRange === '1m' ? 'bg-secondary text-secondary-foreground' : 'text-white/70 hover:text-white'}
          >
            1M
          </Button>
          <Button
            variant={timeRange === '6m' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setTimeRange('6m')}
            className={timeRange === '6m' ? 'bg-secondary text-secondary-foreground' : 'text-white/70 hover:text-white'}
          >
            6M
          </Button>
          <Button
            variant={timeRange === '1y' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setTimeRange('1y')}
            className={timeRange === '1y' ? 'bg-secondary text-secondary-foreground' : 'text-white/70 hover:text-white'}
          >
            1Y
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#fbbf24" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis dataKey="name" stroke="#ffffff70" />
              <YAxis stroke="#ffffff70" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#2d1810',
                  border: '1px solid #ffffff20',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
              <Area
                type="monotone"
                dataKey="ventas"
                stroke="#fbbf24"
                fillOpacity={1}
                fill="url(#colorVentas)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
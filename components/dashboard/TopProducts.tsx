'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Coffee, TrendingUp } from 'lucide-react'

const products = [
  { name: 'Café Latte', sales: 12450, revenue: 49800, trend: '+12%', color: 'bg-amber-500' },
  { name: 'Espresso', sales: 8930, revenue: 26790, trend: '+8%', color: 'bg-amber-600' },
  { name: 'Cappuccino', sales: 7450, revenue: 33525, trend: '+15%', color: 'bg-amber-400' },
  { name: 'Alfajores', sales: 5620, revenue: 22480, trend: '+5%', color: 'bg-amber-300' },
  { name: 'Mocha', sales: 4210, revenue: 21050, trend: '+18%', color: 'bg-amber-500' },
]

const maxSales = Math.max(...products.map(p => p.sales))

export default function TopProducts() {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border-white/20">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-secondary" />
          Productos Más Vendidos
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {products.map((product) => (
            <div key={product.name} className="space-y-2">
              <div className="flex justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Coffee className="h-4 w-4 text-secondary" />
                  <span className="font-medium text-white">{product.name}</span>
                </div>
                <div className="flex gap-4">
                  <span className="text-white/70">{product.sales.toLocaleString()} ventas</span>
                  <span className="text-green-400 text-sm">{product.trend}</span>
                </div>
              </div>
              <Progress value={(product.sales / maxSales) * 100} className="h-2" />
              <div className="flex justify-between text-xs text-white/50">
                <span>${product.revenue.toLocaleString()}</span>
                <span>{Math.round((product.sales / maxSales) * 100)}%</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
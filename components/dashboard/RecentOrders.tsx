'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ShoppingBag, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'

const orders = [
  {
    id: '#12345',
    customer: 'Alex H.',
    avatar: 'AH',
    product: 'Café Latte + Alfajor',
    amount: 2450,
    status: 'completed',
    date: '2024-01-15'
  },
  {
    id: '#12346',
    customer: 'Nataly H.',
    avatar: 'NH',
    product: 'Espresso doble',
    amount: 1800,
    status: 'processing',
    date: '2024-01-15'
  },
  {
    id: '#12347',
    customer: 'Jack M.',
    avatar: 'JM',
    product: 'Cappuccino + Medialuna',
    amount: 2200,
    status: 'completed',
    date: '2024-01-14'
  },
  {
    id: '#12348',
    customer: 'Erick A.',
    avatar: 'EA',
    product: 'Mocha + Alfajor',
    amount: 2650,
    status: 'pending',
    date: '2024-01-14'
  }
]

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'bg-green-500/20 text-green-400 border-green-500/30'
    case 'processing':
      return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    case 'pending':
      return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    default:
      return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'completed':
      return 'Completado'
    case 'processing':
      return 'Procesando'
    case 'pending':
      return 'Pendiente'
    default:
      return status
  }
}

export default function RecentOrders() {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border-white/20">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-white flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-secondary" />
          Órdenes Recientes
        </CardTitle>
        <Button variant="ghost" size="sm" className="text-white/70 hover:text-white">
          Ver todas
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-all duration-300"
            >
              <div className="flex items-center gap-4">
                <Avatar>
                  <AvatarFallback className="bg-secondary/20 text-secondary">
                    {order.avatar}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-white">{order.customer}</p>
                    <p className="text-xs text-white/50">{order.id}</p>
                  </div>
                  <p className="text-sm text-white/70">{order.product}</p>
                  <p className="text-xs text-white/50">{order.date}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-white">${order.amount.toLocaleString()}</p>
                <Badge variant="outline" className={getStatusColor(order.status)}>
                  {getStatusText(order.status)}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
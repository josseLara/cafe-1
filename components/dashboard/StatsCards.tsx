'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp, ShoppingBag, Users, DollarSign, ArrowUpRight, ArrowDownRight, Eye, Gift } from 'lucide-react'

const stats = [
  {
    title: 'Views',
    value: '52,550',
    change: '+12.5%',
    trend: 'up',
    icon: Eye,
    color: 'from-blue-500 to-blue-600'
  },
  {
    title: 'Redemptions',
    value: '4,200',
    change: '+8.2%',
    trend: 'up',
    icon: Gift,
    color: 'from-green-500 to-green-600'
  },
  {
    title: 'Total Sales',
    value: '$12,450',
    change: '+18.3%',
    trend: 'up',
    icon: DollarSign,
    color: 'from-purple-500 to-purple-600'
  },
  {
    title: 'Active Campaigns',
    value: '3',
    change: '-1',
    trend: 'down',
    icon: TrendingUp,
    color: 'from-orange-500 to-orange-600'
  },
]

export default function StatsCards() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-6">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
        >
          <Card className="relative overflow-hidden bg-white/10 backdrop-blur-lg border-white/20 hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`h-12 w-12 rounded-lg bg-gradient-to-r ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className={`flex items-center gap-1 text-sm ${
                  stat.trend === 'up' ? 'text-green-400' : 'text-red-400'
                }`}>
                  {stat.change}
                  {stat.trend === 'up' ? (
                    <ArrowUpRight className="h-4 w-4" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4" />
                  )}
                </div>
              </div>
              <div>
                <p className="text-sm text-white/70">{stat.title}</p>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  )
}
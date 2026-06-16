'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { Calendar } from 'lucide-react'

const data = [
  { date: '08.31', redemptions: 2000 },
  { date: '09.01', redemptions: 2500 },
  { date: '09.02', redemptions: 2200 },
  { date: '09.03', redemptions: 2800 },
  { date: '09.04', redemptions: 3100 },
  { date: '09.05', redemptions: 2900 },
  { date: '09.06', redemptions: 3500 },
]

export default function DailyRedemptions() {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border-white/20">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Calendar className="h-5 w-5 text-secondary" />
          Redenciones Diarias
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis dataKey="date" stroke="#ffffff70" />
              <YAxis stroke="#ffffff70" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#2d1810',
                  border: '1px solid #ffffff20',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
              <Bar dataKey="redemptions" fill="#fbbf24" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="flex justify-between text-sm">
            <span className="text-white/70">4 Sep 2021</span>
            <span className="text-white font-bold">2,000</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
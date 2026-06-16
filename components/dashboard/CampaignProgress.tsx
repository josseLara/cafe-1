'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Gift, Clock } from 'lucide-react'

const campaigns = [
  {
    name: 'Rebaid Campaign',
    remaining: '48h',
    redemptions: 36,
    total: 100,
    remainingTime: '72h',
    redemption: 18,
    color: 'bg-secondary'
  }
]

export default function CampaignProgress() {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border-white/20">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Gift className="h-5 w-5 text-secondary" />
          Campaña Activa
        </CardTitle>
      </CardHeader>
      <CardContent>
        {campaigns.map((campaign) => (
          <div key={campaign.name} className="space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-white">{campaign.name}</h3>
                <Badge variant="outline" className="mt-1 border-secondary text-secondary">
                  Activa
                </Badge>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-white/70 text-sm">
                  <Clock className="h-4 w-4" />
                  <span>Restante: {campaign.remaining}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm text-white/70 mb-1">
                  <span>Redenciones</span>
                  <span>{campaign.redemptions} / {campaign.total}</span>
                </div>
                <Progress value={(campaign.redemptions / campaign.total) * 100} className="h-2" />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{campaign.redemptions}</p>
                  <p className="text-xs text-white/50">Redenciones</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{campaign.remainingTime}</p>
                  <p className="text-xs text-white/50">Tiempo restante</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
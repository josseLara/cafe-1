// app/sucursales/page.tsx
'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import {
  MapPin,
  Phone,
  Clock,
  Navigation,
  Wifi,
  Car,
  Dog,
  Music,
  Baby,
  Waves,
  X,
  Loader2,
  Coffee
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  Map,
  MapMarker,
  MarkerContent,
  MarkerTooltip,
  MapRoute,
} from '@/components/ui/map'
import { toast } from 'sonner'
import { Branch, branchesService } from '@/lib/api/api-branches'
import Loading from '@/components/dashboard/Loading'

const featureIcons: Record<string, React.ElementType> = {
  'WiFi Gratis': Wifi,
  Estacionamiento: Car,
  'Pet Friendly': Dog,
  'Shows en Vivo': Music,
  'Área Infantil': Baby,
  'Vista al Río': Waves,
  Terraza: Waves,
}

export default function SucursalesPage() {
  const [branches, setBranches] = useState<Branch[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [isLoadingLocation, setIsLoadingLocation] = useState(false)
  const [directions, setDirections] = useState<{ distance: string; duration: string } | null>(null)
  const [mapCenter, setMapCenter] = useState({ lat: -34.6037, lng: -58.3816 })
  const [mapZoom, setMapZoom] = useState(12)
  const mapRef = useRef<any>(null)

  useEffect(() => {
    loadBranches()
  }, [])

  const loadBranches = async () => {
    try {
      setLoading(true)
      const data = await branchesService.getAll()
      setBranches(data.branches ?? [])
      
      if (data.branches?.length > 0) {
        setMapCenter({
          lat: data.branches[0].lat,
          lng: data.branches[0].lng,
        })
      }
    } catch (error) {
      console.error('Error al cargar sucursales:', error)
      toast.error('Error al cargar las sucursales')
    } finally {
      setLoading(false)
    }
  }

  const getUserLocation = useCallback(() => {
    setIsLoadingLocation(true)

    const fallbackLocation = { lat: -34.6037, lng: -58.3816 }

    if (!navigator.geolocation) {
      setUserLocation(fallbackLocation)
      setMapCenter(fallbackLocation)
      setIsLoadingLocation(false)
      toast.error('Tu navegador no soporta geolocalización')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }
        setUserLocation(location)
        setMapCenter(location)
        setMapZoom(14)
        setIsLoadingLocation(false)
      },
      (error) => {
        console.error('Error getting location:', error)
        setUserLocation(fallbackLocation)
        setMapCenter(fallbackLocation)
        setIsLoadingLocation(false)
        toast.error('No se pudo obtener tu ubicación')
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    )
  }, [])

  useEffect(() => {
    getUserLocation()
  }, [getUserLocation])

  const calculateRoute = useCallback(
    (branch: Branch) => {
      if (!userLocation) return

      const R = 6371
      const dLat = ((branch.lat - userLocation.lat) * Math.PI) / 180
      const dLon = ((branch.lng - userLocation.lng) * Math.PI) / 180
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((userLocation.lat * Math.PI) / 180) *
          Math.cos((branch.lat * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2)
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
      const distance = R * c
      const duration = (distance / 30) * 60

      setDirections({
        distance: distance < 1 ? `${Math.round(distance * 1000)} m` : `${distance.toFixed(1)} km`,
        duration: duration < 60 ? `${Math.round(duration)} min` : `${Math.floor(duration / 60)}h ${Math.round(duration % 60)}min`,
      })
    },
    [userLocation]
  )

  useEffect(() => {
    if (selectedBranch && userLocation) {
      calculateRoute(selectedBranch)
      setMapCenter({ lat: selectedBranch.lat, lng: selectedBranch.lng })
      setMapZoom(15)
    }
  }, [selectedBranch, userLocation, calculateRoute])

  const openInMaps = (branch: Branch) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${branch.lat},${branch.lng}`
    window.open(url, '_blank')
  }

  const handleMarkerClick = (branch: Branch) => {
    setSelectedBranch(branch)
  }

  if (loading) {
    return <Loading />
  }

  if (branches.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="bg-card border-border max-w-md text-center">
          <CardContent className="p-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <MapPin className="h-8 w-8 text-primary" />
            </div>
            <h2 className="font-title text-xl font-normal text-foreground mb-2">No hay sucursales disponibles</h2>
            <p className="text-sm italic text-muted-foreground">Pronto abriremos nuevas sucursales</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-8 pt-20">
      {/* Hero */}
      <div className="text-center pt-5 pb-12 border-b border-border relative">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[60px] h-[2px] bg-primary" />
        <p className="font-title text-[11px] tracking-[0.25em] text-primary uppercase mb-2">Puerta del Sol</p>
        <h1 className="font-title text-3xl font-normal text-foreground tracking-wide mb-2">Nuestras Sucursales</h1>
        <p className="text-sm italic text-muted-foreground max-w-md mx-auto">
          Encontrá la cafetería más cercana y visitanos
        </p>
      </div>

      <div className="text-center text-border text-sm py-4 border-t border-b border-border">— ✦ —</div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* MAP */}
          <div className="order-2 lg:order-1">
            <Card className="bg-card border-border overflow-hidden rounded-lg">
              <div className="relative h-[500px]">
                <Map
                  ref={mapRef}
                  center={mapCenter}
                  zoom={mapZoom}
                  className="h-full w-full"
                  onZoomChange={(zoom: number) => {
                    if (!isNaN(zoom)) setMapZoom(zoom)
                  }}
                >
                  {/* User Location */}
                  {userLocation && (
                    <MapMarker latitude={userLocation.lat} longitude={userLocation.lng} draggable={false}>
                      <MarkerContent>
                        <div className="relative">
                          <div className="h-5 w-5 rounded-full bg-blue-500 ring-4 ring-blue-500/30" />
                          <div className="absolute inset-0 h-5 w-5 rounded-full bg-blue-500 animate-ping opacity-75" />
                        </div>
                        <MarkerTooltip className="font-body text-xs">Tu ubicación</MarkerTooltip>
                      </MarkerContent>
                    </MapMarker>
                  )}

                  {/* Branches */}
                  {branches.map((branch, index) => (
                    <MapMarker
                      key={branch.id}
                      latitude={branch.lat}
                      longitude={branch.lng}
                      draggable={false}
                      onClick={() => handleMarkerClick(branch)}
                    >
                      <MarkerContent>
                        <div className={cn('transition-all cursor-pointer', selectedBranch?.id === branch.id && 'scale-125')}>
                          <div
                            className={cn(
                              'h-8 w-8 rounded-full flex items-center justify-center font-title text-sm font-bold shadow-lg',
                              selectedBranch?.id === branch.id ? 'bg-primary scale-110' : 'bg-primary/80'
                            )}
                          >
                            {index + 1}
                          </div>
                        </div>
                        <MarkerTooltip className="bg-card border border-border rounded-md p-2">
                          <p className="font-title text-xs text-foreground">{branch.name}</p>
                          <p className="text-xs text-muted-foreground">{branch.address}</p>
                        </MarkerTooltip>
                      </MarkerContent>
                    </MapMarker>
                  ))}

                  {/* Route */}
                  {selectedBranch && userLocation && (
                    <MapRoute
                      origin={{ lat: userLocation.lat, lng: userLocation.lng }}
                      coordinates={[selectedBranch.lat, selectedBranch.lng] as any}
                      options={{ strokeColor: '#f97316', strokeWeight: 4, strokeOpacity: 0.8 }}
                    />
                  )}
                </Map>

                {/* Legend */}
                <div className="absolute bottom-4 left-4 bg-background/90 backdrop-blur-sm rounded-md p-3 shadow-lg z-10 border border-border">
                  <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                      <span className="text-muted-foreground">Sucursales</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                      <span className="text-muted-foreground">Tu ubicación</span>
                    </div>
                    {selectedBranch && (
                      <div className="flex items-center gap-2">
                        <div className="h-px w-4 bg-primary" />
                        <span className="text-muted-foreground">Ruta</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Location button */}
                <Button
                  size="sm"
                  className="absolute top-4 right-4 shadow-lg z-10 bg-background border border-border hover:bg-secondary text-foreground"
                  onClick={getUserLocation}
                  disabled={isLoadingLocation}
                >
                  <Navigation className={cn('h-3.5 w-3.5 mr-2', isLoadingLocation && 'animate-spin')} />
                  {isLoadingLocation ? 'Buscando...' : 'Mi ubicación'}
                </Button>
              </div>
            </Card>

            {/* Route Info */}
            {selectedBranch && directions && (
              <Card className="bg-card border-border mt-4 rounded-lg">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-title text-[10px] tracking-[0.15em] uppercase text-muted-foreground mb-1">
                        Distancia a {selectedBranch.name}
                      </p>
                      <div className="flex items-center gap-4">
                        <span className="font-title text-xl font-bold text-primary">{directions.distance}</span>
                        <span className="text-muted-foreground/30">•</span>
                        <span className="text-sm text-muted-foreground">{directions.duration}</span>
                      </div>
                    </div>
                    <Button onClick={() => openInMaps(selectedBranch)} className="bg-primary hover:bg-primary/80 text-primary-foreground">
                      <Navigation className="h-3.5 w-3.5 mr-2" />
                      Ir ahora
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* STORES LIST */}
          <div className="order-1 lg:order-2 space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-title text-[11px] tracking-[0.2em] uppercase text-primary">
                {branches.length} Sucursales en Buenos Aires
              </p>
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {branches.map((branch, index) => (
                <Card
                  key={branch.id}
                  className={cn(
                    'cursor-pointer transition-all hover:shadow-md bg-card border-border rounded-lg',
                    selectedBranch?.id === branch.id && 'ring-1 ring-primary'
                  )}
                  onClick={() => setSelectedBranch(branch)}
                >
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                        <span className="font-title text-sm font-bold text-primary">{index + 1}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-title text-sm tracking-wide text-foreground">{branch.name}</h3>
                          {selectedBranch?.id === branch.id && (
                            <Badge className="bg-primary/10 text-primary border-0 text-[9px] font-title tracking-wide">
                              Seleccionada
                            </Badge>
                          )}
                        </div>
                        <div className="mt-2 space-y-1.5">
                          <div className="flex items-center gap-2 text-sm">
                            <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                            <span className="text-muted-foreground text-sm">{branch.address}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                            <span className="text-muted-foreground text-sm">{branch.phone}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                            <span className="text-muted-foreground text-sm">{branch.hours}</span>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {branch.features.map((feature) => {
                            const Icon = featureIcons[feature] || MapPin
                            return (
                              <Badge key={feature} variant="outline" className="gap-1 border-border text-muted-foreground text-[9px] font-title tracking-wide">
                                <Icon className="h-2.5 w-2.5" />
                                {feature}
                              </Badge>
                            )
                          })}
                        </div>
                        <div className="mt-3 flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-border text-muted-foreground hover:text-primary hover:border-primary text-xs h-8"
                            onClick={(e) => {
                              e.stopPropagation()
                              openInMaps(branch)
                            }}
                          >
                            <Navigation className="h-3 w-3 mr-1" />
                            Cómo llegar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-border text-muted-foreground hover:text-primary hover:border-primary text-xs h-8"
                            onClick={(e) => {
                              e.stopPropagation()
                              window.open(`tel:${branch.phone}`, '_self')
                            }}
                          >
                            <Phone className="h-3 w-3 mr-1" />
                            Llamar
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Modal */}
      {selectedBranch && (
        <div className="fixed inset-x-0 bottom-0 z-50 lg:hidden">
          <Card className="bg-card border-border rounded-t-2xl shadow-2xl">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-title text-base text-foreground">{selectedBranch.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{selectedBranch.address}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedBranch(null)} className="text-muted-foreground hover:text-foreground">
                  <X className="h-4 w-4" />
                </Button>
              </div>
              {directions && (
                <div className="mt-4 flex items-center gap-4 p-3 bg-secondary/50 rounded-lg">
                  <div>
                    <p className="font-title text-[9px] tracking-wide uppercase text-muted-foreground">Distancia</p>
                    <p className="font-title text-base text-primary">{directions.distance}</p>
                  </div>
                  <div className="h-8 w-px bg-border" />
                  <div>
                    <p className="font-title text-[9px] tracking-wide uppercase text-muted-foreground">Tiempo</p>
                    <p className="font-title text-base text-primary">{directions.duration}</p>
                  </div>
                </div>
              )}
              <div className="mt-4 flex gap-3">
                <Button className="flex-1 bg-primary hover:bg-primary/80 text-primary-foreground" onClick={() => openInMaps(selectedBranch)}>
                  <Navigation className="h-3.5 w-3.5 mr-2" />
                  Ir ahora
                </Button>
                <Button variant="outline" className="border-border text-muted-foreground" onClick={() => window.open(`tel:${selectedBranch.phone}`, '_self')}>
                  <Phone className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="text-center py-5 text-muted-foreground/40 text-[11px] tracking-[0.12em] uppercase font-title border-t border-border mt-6">— Buen provecho —</div>
    </div>
  )
}
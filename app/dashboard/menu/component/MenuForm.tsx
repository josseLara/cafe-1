'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Calendar } from '@/components/ui/calendar'
import { Calendar as CalendarIcon, Plus, Trash2, ArrowLeft, Loader2, CalendarRange, Infinity, CalendarDays, Soup, Ham, IceCream, GlassWater } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { toast } from 'sonner'
import { dailyMenuService, DailyMenu } from '@/lib/api/api-menu'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'

interface MenuFormProps {
    menu?: DailyMenu
    isEditing?: boolean
}

interface MenuItem {
    id: string
    name: string
    description: string
}

interface MenuSection {
    key: 'starters' | 'mains' | 'desserts' | 'drinks'
    title: string
    icon: any
    placeholder: string
}

const menuSections: MenuSection[] = [
    { key: 'starters', title: 'Primeros Platos', icon: <Soup className="h-4 w-4" />, placeholder: 'Ej: Ensalada mixta, Sopa del día...' },
    { key: 'mains', title: 'Segundos Platos', icon: <Ham className="h-4 w-4" />, placeholder: 'Ej: Pollo al ajillo, Merluza a la romana...' },
    { key: 'desserts', title: 'Postres', icon: <IceCream className="h-4 w-4" />, placeholder: 'Ej: Flan casero, Tarta de queso...' },
    { key: 'drinks', title: 'Bebidas', icon: <GlassWater className="h-4 w-4" />, placeholder: 'Ej: Agua, Vino de la casa...' },
]

// Días de la semana
const daysOfWeek = [
    { value: 0, label: 'Domingo' },
    { value: 1, label: 'Lunes' },
    { value: 2, label: 'Martes' },
    { value: 3, label: 'Miércoles' },
    { value: 4, label: 'Jueves' },
    { value: 5, label: 'Viernes' },
    { value: 6, label: 'Sábado' }
]

// Función para generar IDs únicos
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

// Función segura para convertir fecha
const safeParseDate = (dateValue: any): Date | null => {
    if (!dateValue) return null
    try {
        const date = new Date(dateValue)
        return isNaN(date.getTime()) ? null : date
    } catch {
        return null
    }
}

export function MenuForm({ menu, isEditing = false }: MenuFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    
    // Fechas seleccionadas (múltiples)
    const [selectedDates, setSelectedDates] = useState<Date[]>(() => {
        if (menu && menu.selectedDates && menu.selectedDates.length > 0) {
            // Filtrar fechas válidas
            return menu.selectedDates
                .map(d => safeParseDate(d))
                .filter((d): d is Date => d !== null)
        }
        return []
    })
    
    // Días de la semana seleccionados
    const [selectedWeekDays, setSelectedWeekDays] = useState<number[]>(() => {
        if (menu && menu.selectedWeekDays) {
            return menu.selectedWeekDays
        }
        return []
    })
    
    // Modo "siempre disponible"
    const [alwaysAvailable, setAlwaysAvailable] = useState(() => {
        if (menu) return menu.alwaysAvailable || false
        return false
    })
    
    // Modo de selección
    const [selectionMode, setSelectionMode] = useState<'specific' | 'weekly'>(() => {
        if (menu) {
            if (menu.alwaysAvailable) return 'specific'
            if (menu.selectionMode === 'weekly') return 'weekly'
            return 'specific'
        }
        return 'specific'
    })
    
    const [formData, setFormData] = useState({
        name: menu?.name || 'Menú del Día',
        description: menu?.description || '',
        fullMenuPrice: menu?.fullMenuPrice || 10,
        halfMenuPrice: menu?.halfMenuPrice || 0,
        starters: menu?.starters?.length
            ? menu.starters.map(s => ({ id: generateId(), name: s.name, description: s.description || '' }))
            : [{ id: generateId(), name: '', description: '' }],
        mains: menu?.mains?.length
            ? menu.mains.map(m => ({ id: generateId(), name: m.name, description: m.description || '' }))
            : [{ id: generateId(), name: '', description: '' }],
        desserts: menu?.desserts?.length
            ? menu.desserts.map(d => ({ id: generateId(), name: d.name, description: d.description || '' }))
            : [{ id: generateId(), name: '', description: '' }],
        drinks: menu?.drinks?.length
            ? menu.drinks.map(d => ({ id: generateId(), name: d.name, description: d.description || '' }))
            : [{ id: generateId(), name: '', description: '' }],
    })

    const addMenuItem = (section: keyof typeof formData) => {
        setFormData(prev => ({
            ...prev,
            [section]: [...(prev[section] as MenuItem[]), { id: generateId(), name: '', description: '' }]
        }))
    }

    const removeMenuItem = (section: keyof typeof formData, id: string) => {
        setFormData(prev => ({
            ...prev,
            [section]: (prev[section] as MenuItem[]).filter(item => item.id !== id)
        }))
    }

    const updateMenuItem = (
        section: keyof typeof formData,
        id: string,
        field: keyof MenuItem,
        value: string
    ) => {
        setFormData(prev => ({
            ...prev,
            [section]: (prev[section] as MenuItem[]).map(item =>
                item.id === id ? { ...item, [field]: value } : item
            )
        }))
    }

    const toggleDayOfWeek = (day: number) => {
        setSelectedWeekDays(prev =>
            prev.includes(day)
                ? prev.filter(d => d !== day)
                : [...prev, day]
        )
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // const hasValidStarters = formData.starters.some(item => item.name.trim())
        // const hasValidMains = formData.mains.some(item => item.name.trim())
        // const hasValidDesserts = formData.desserts.some(item => item.name.trim())

        // Validar disponibilidad
        if (!alwaysAvailable) {
            if (selectionMode === 'specific' && selectedDates.length === 0) {
                toast.error('Selecciona al menos una fecha para el menú')
                return
            }
            if (selectionMode === 'weekly' && selectedWeekDays.length === 0) {
                toast.error('Selecciona al menos un día de la semana')
                return
            }
        }

        setLoading(true)
        try {
            const cleanData: any = {
                name: formData.name,
                description: formData.description || null,
                fullMenuPrice: formData.fullMenuPrice,
                halfMenuPrice: formData.halfMenuPrice,
                alwaysAvailable: alwaysAvailable,
                selectionMode: selectionMode,
                starters: formData.starters.filter(item => item.name.trim()).map(({ name, description }) => ({ 
                    name, 
                    description: description || null 
                })),
                mains: formData.mains.filter(item => item.name.trim()).map(({ name, description }) => ({ 
                    name, 
                    description: description || null 
                })),
                desserts: formData.desserts.filter(item => item.name.trim()).map(({ name, description }) => ({ 
                    name, 
                    description: description || null 
                })),
                drinks: formData.drinks.filter(item => item.name.trim()).map(({ name, description }) => ({ 
                    name, 
                    description: description || null 
                })),
            }

            if (alwaysAvailable) {
                cleanData.selectedDates = []
                cleanData.selectedWeekDays = []
            } else if (selectionMode === 'specific') {
                cleanData.selectedDates = selectedDates.map(d => format(d, 'yyyy-MM-dd'))
                cleanData.selectedWeekDays = []
            } else if (selectionMode === 'weekly') {
                cleanData.selectedWeekDays = selectedWeekDays
                cleanData.selectedDates = []
            }

            if (isEditing && menu) {
                await dailyMenuService.update(menu.id, cleanData)
                toast.success('Menú actualizado correctamente')
            } else {
                await dailyMenuService.create(cleanData)
                toast.success('Menú creado correctamente')
            }

            router.push('/dashboard/menu')
            router.refresh()
        } catch (error: any) {
            console.error('Error saving menu:', error)
            toast.error(error.message || 'Error al guardar el menú')
        } finally {
            setLoading(false)
        }
    }

    const renderMenuItemSection = (section: MenuSection, items: MenuItem[]) => (
        <div className="mb-6" key={section.key}>
            <div className="flex items-center justify-between mb-3">
                <Label className="text-white text-sm font-medium">
                    {section.icon} {section.title}
                </Label>
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => addMenuItem(section.key)}
                    className="h-7 px-2 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10"
                >
                    <Plus className="h-3.5 w-3.5 mr-1" />
                    <span className="text-xs">Agregar</span>
                </Button>
            </div>
            <div className="space-y-2">
                {items.map((item) => (
                    <div key={item.id} className="flex gap-2">
                        <div className="w-6 text-xs text-white/40 text-right pt-2">
                            {items.findIndex(i => i.id === item.id) + 1}
                        </div>
                        <Input
                            placeholder="Nombre"
                            value={item.name}
                            onChange={(e) => updateMenuItem(section.key, item.id, 'name', e.target.value)}
                            className="flex-1 bg-gray-900/50 border-white/10 text-white text-sm h-9 placeholder:text-white/30 focus:border-amber-500"
                        />
                        <Input
                            placeholder="Descripción (opcional)"
                            value={item.description}
                            onChange={(e) => updateMenuItem(section.key, item.id, 'description', e.target.value)}
                            className="flex-[0.7] bg-gray-900/50 border-white/10 text-white text-sm h-9 placeholder:text-white/30 focus:border-amber-500"
                        />
                        <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => removeMenuItem(section.key, item.id)}
                            className="h-9 w-9 text-white/40 hover:text-red-400 hover:bg-red-500/10"
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    )

    return (
        <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => router.back()}
                            className="text-white/60 hover:text-white"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Volver
                        </Button>
                        <div>
                            <h1 className="text-2xl font-light text-white">
                                {isEditing ? 'Editar' : 'Nuevo'} <span className="text-amber-400 font-medium italic">Menú</span>
                            </h1>
                            <p className="text-white/40 text-sm mt-1">
                                {isEditing ? 'Modifica los datos del menú' : 'Completa los datos para crear un nuevo menú'}
                            </p>
                        </div>
                    </div>
                    <Button
                        type="submit"
                        disabled={loading}
                        className="bg-amber-500 hover:bg-amber-600 text-white font-medium h-10 px-6"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Guardando...
                            </>
                        ) : (
                            isEditing ? 'Actualizar Menú' : 'Crear Menú'
                        )}
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Sidebar - Disponibilidad */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Switch Siempre Disponible */}
                        <Card className="bg-gray-900/40 border-white/10 backdrop-blur-sm">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <Label className="text-white font-medium flex items-center gap-2">
                                            <Infinity className="h-4 w-4 text-amber-400" />
                                            Siempre disponible
                                        </Label>
                                        <p className="text-white/40 text-xs mt-1">
                                            El menú estará disponible todos los días
                                        </p>
                                    </div>
                                    <Switch
                                        checked={alwaysAvailable}
                                        onCheckedChange={(checked) => {
                                            setAlwaysAvailable(checked)
                                            if (checked) {
                                                setSelectionMode('specific')
                                                setSelectedDates([])
                                                setSelectedWeekDays([])
                                            }
                                        }}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {!alwaysAvailable && (
                            <>
                                {/* Modo de selección */}
                                <Card className="bg-gray-900/40 border-white/10 backdrop-blur-sm">
                                    <CardContent className="p-6">
                                        <Label className="text-white/60 text-xs font-medium tracking-wider uppercase mb-3 block">
                                            Modo de selección
                                        </Label>
                                        <div className="flex gap-2">
                                            <Button
                                                type="button"
                                                variant={selectionMode === 'specific' ? 'default' : 'outline'}
                                                onClick={() => setSelectionMode('specific')}
                                                className={selectionMode === 'specific' ? 'bg-amber-500' : 'border-white/20 text-white/70'}
                                            >
                                                <CalendarIcon className="h-4 w-4 mr-2" />
                                                Fechas específicas
                                            </Button>
                                            <Button
                                                type="button"
                                                variant={selectionMode === 'weekly' ? 'default' : 'outline'}
                                                onClick={() => setSelectionMode('weekly')}
                                                className={selectionMode === 'weekly' ? 'bg-amber-500' : 'border-white/20 text-white/70'}
                                            >
                                                <CalendarDays className="h-4 w-4 mr-2" />
                                                Días de semana
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Selección de fechas específicas */}
                                {selectionMode === 'specific' && (
                                    <Card className="bg-gray-900/40 border-white/10 backdrop-blur-sm">
                                        <CardContent className="p-6">
                                            <Label className="text-white/60 text-xs font-medium tracking-wider uppercase flex items-center gap-2 mb-4">
                                                <CalendarIcon className="h-3.5 w-3.5" />
                                                Seleccionar Fechas
                                            </Label>
                                            <Calendar
                                                mode="multiple"
                                                selected={selectedDates}
                                                onSelect={(dates) => dates && setSelectedDates(dates)}
                                                className="rounded-md border-white/10 [&_.rdp-day_button]:text-white/70 [&_.rdp-day_selected]:bg-amber-500 [&_.rdp-day_selected]:text-white"
                                                locale={es}
                                                disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                                            />
                                            {selectedDates.length > 0 && (
                                                <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">
                                                    <p className="text-white/50 text-xs mb-2">
                                                        Fechas seleccionadas ({selectedDates.length}):
                                                    </p>
                                                    <div className="flex flex-wrap gap-1">
                                                        {selectedDates.map((date, idx) => (
                                                            <Badge key={idx} variant="outline" className="text-xs border-white/20">
                                                                {format(date, 'dd/MM/yyyy')}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Selección de días de semana */}
                                {selectionMode === 'weekly' && (
                                    <Card className="bg-gray-900/40 border-white/10 backdrop-blur-sm">
                                        <CardContent className="p-6">
                                            <Label className="text-white/60 text-xs font-medium tracking-wider uppercase flex items-center gap-2 mb-4">
                                                <CalendarDays className="h-3.5 w-3.5" />
                                                Días de la semana
                                            </Label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {daysOfWeek.map((day) => (
                                                    <button
                                                        key={day.value}
                                                        type="button"
                                                        onClick={() => toggleDayOfWeek(day.value)}
                                                        className={`px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                                                            selectedWeekDays.includes(day.value)
                                                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                                                                : 'bg-gray-800/50 text-white/70 border border-white/10 hover:border-white/30'
                                                        }`}
                                                    >
                                                        {day.label}
                                                    </button>
                                                ))}
                                            </div>
                                            {selectedWeekDays.length > 0 && (
                                                <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">
                                                    <p className="text-white/50 text-xs">
                                                        Disponible los: {selectedWeekDays.map(d => daysOfWeek.find(day => day.value === d)?.label).join(', ')}
                                                    </p>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                )}
                            </>
                        )}
                    </div>

                    {/* Formulario Principal */}
                    <div className="lg:col-span-2">
                        <Card className="bg-gray-900/40 border-white/10 backdrop-blur-sm">
                            <CardContent className="p-6 space-y-6">
                                {/* Información básica */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-white/60 text-xs">Nombre del menú *</Label>
                                        <Input
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="mt-1 bg-gray-800/50 border-white/10 text-white text-sm h-9"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-white/60 text-xs">Descripción (opcional)</Label>
                                        <Input
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            className="mt-1 bg-gray-800/50 border-white/10 text-white text-sm h-9"
                                            placeholder="Descripción del menú"
                                        />
                                    </div>
                                </div>

                                {/* Precios */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-white/60 text-xs">Menú Completo (ARG)</Label>
                                        <Input
                                            type="number"
                                            step="0.5"
                                            value={formData.fullMenuPrice}
                                            onChange={(e) => setFormData({ ...formData, fullMenuPrice: parseFloat(e.target.value) })}
                                            className="mt-1 bg-gray-800/50 border-white/10 text-white text-sm h-9"
                                        />
                                        <p className="text-white/30 text-[10px] mt-1">Incluye: primero, segundo, postre, bebida, pan</p>
                                    </div>
                                    <div>
                                        <Label className="text-white/60 text-xs">Medio Menú (ARG)</Label>
                                        <Input
                                            type="number"
                                            step="0.5"
                                            value={formData.halfMenuPrice}
                                            onChange={(e) => setFormData({ ...formData, halfMenuPrice: parseFloat(e.target.value) })}
                                            className="mt-1 bg-gray-800/50 border-white/10 text-white text-sm h-9"
                                        />
                                        <p className="text-white/30 text-[10px] mt-1">Incluye: primero, bebida, pan, postre/café</p>
                                    </div>
                                </div>

                                <div className="h-px bg-white/10 my-2" />

                                {/* Secciones del menú */}
                                {menuSections.map((section) => renderMenuItemSection(section, formData[section.key] as MenuItem[]))}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </form>
        </div>
    )
}
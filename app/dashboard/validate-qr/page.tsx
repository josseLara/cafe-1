'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    QrCode,
    CheckCircle,
    Package,
    User,
    Phone,
    Clock,
    MapPin,
    Coffee,
    Loader2,
    Scan,
    Camera,
    CameraOff,
    Smartphone
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { Html5QrcodeScanner } from 'html5-qrcode'
import { ordersService, type Order } from '@/lib/api/api-orders'
import { PageHeader } from '@/components/dashboard/PageHeader'

const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-500/20 text-yellow-400',
    PENDING_PAYMENT: 'bg-yellow-500/20 text-yellow-400',
    CONFIRMED: 'bg-blue-500/20 text-blue-400',
    PREPARING: 'bg-orange-500/20 text-orange-400',
    READY: 'bg-green-500/20 text-green-400',
    COMPLETED: 'bg-green-500/20 text-green-400',
    CANCELLED: 'bg-red-500/20 text-red-400',
}

const statusLabels: Record<string, string> = {
    PENDING: 'Pendiente',
    PENDING_PAYMENT: 'Pendiente de pago',
    CONFIRMED: 'Confirmado',
    PREPARING: 'En preparación',
    READY: 'Listo para retirar',
    COMPLETED: 'Entregado',
    CANCELLED: 'Cancelado',
}

export default function ValidateQRPage() {
    const [qrInput, setQrInput] = useState('')
    const [order, setOrder] = useState<Order | null>(null)
    const [loading, setLoading] = useState(false)
    const [verifying, setVerifying] = useState(false)
    const [scannerActive, setScannerActive] = useState(false)
    const [cameraError, setCameraError] = useState('')
    const scannerRef = useRef<Html5QrcodeScanner | null>(null)

    // Inicializar scanner
    const startScanner = () => {
        setScannerActive(true)
        setCameraError('')
    }

    // Detener scanner
    const stopScanner = async () => {
        if (scannerRef.current) {
            try {
                await scannerRef.current.clear()
            } catch (err) {
                console.error("Error al limpiar el scanner:", err)
            }
            scannerRef.current = null
        }
        setScannerActive(false)
    }

    // Montar el escáner cuando el div esté listo
    useEffect(() => {
        if (!scannerActive) return

        const timer = setTimeout(() => {
            const element = document.getElementById("qr-reader")
            if (!element) {
                console.error("El elemento #qr-reader aún no está listo")
                return
            }

            const scanner = new Html5QrcodeScanner(
                "qr-reader",
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    aspectRatio: 1.0,
                    showTorchButton: true,
                },
                false
            )

            scannerRef.current = scanner

            scanner.render(
                (decodedText) => {
                    console.log('QR escaneado:', decodedText)
                    handleScannedQR(decodedText)
                    stopScanner()
                },
                (error) => {
                    if (!error.includes('No QR code found')) {
                        console.error('Error escaneando:', error)
                    }
                }
            )
        }, 50)

        return () => {
            clearTimeout(timer)
        }
    }, [scannerActive])

    const handleScannedQR = async (qrData: string) => {
        setVerifying(true)
        try {
            let orderId = qrData

            // Intentar parsear JSON del QR
            try {
                const parsed = JSON.parse(qrData)
                orderId = parsed.orderId || parsed.id
            } catch {
                // Si no es JSON, usar el texto directamente
                if (!qrData.match(/^[a-zA-Z0-9]{25}$/)) {
                    // Intentar como número de pedido
                    const orderNumber = parseInt(qrData)
                    if (!isNaN(orderNumber)) {
                        const { order: foundOrder } = await ordersService.getByOrderNumber(orderNumber)
                        if (foundOrder) {
                            setOrder(foundOrder)
                            toast.success(`Pedido #${ordersService.formatOrderNumber(foundOrder.orderNumber)} encontrado`)
                            setQrInput(qrData)
                            return
                        }
                    }
                    toast.error('Código QR inválido')
                    return
                }
            }

            const { order: foundOrder } = await ordersService.getById(orderId)

            if (foundOrder) {
                setOrder(foundOrder)
                setQrInput(qrData)
                toast.success(`Pedido #${ordersService.formatOrderNumber(foundOrder.orderNumber)} encontrado`)
            } else {
                toast.error('Pedido no encontrado')
            }
        } catch (error) {
            console.error('Error al procesar QR:', error)
            toast.error('Error al procesar el código QR')
        } finally {
            setVerifying(false)
        }
    }

    const handleVerifyOrder = async () => {
        if (!qrInput.trim()) {
            toast.error('Ingresa el código del pedido o escanea el QR')
            return
        }

        setVerifying(true)
        try {
            let foundOrder: Order | null = null

            // Verificar si es un ID de pedido (formato de 25 caracteres)
            if (qrInput.match(/^[a-zA-Z0-9]{25}$/)) {
                const { order: result } = await ordersService.getById(qrInput)
                foundOrder = result
            } else {
                // Intentar como número de pedido
                const orderNumber = parseInt(qrInput)
                if (isNaN(orderNumber)) {
                    toast.error('Código inválido')
                    return
                }
                const { order: result } = await ordersService.getByOrderNumber(orderNumber)
                foundOrder = result
            }

            if (foundOrder) {
                setOrder(foundOrder)
                toast.success(`Pedido #${ordersService.formatOrderNumber(foundOrder.orderNumber)} encontrado`)
            } else {
                toast.error('Pedido no encontrado')
                setOrder(null)
            }
        } catch (error) {
            console.error('Error al verificar pedido:', error)
            toast.error('Error al verificar el pedido')
            setOrder(null)
        } finally {
            setVerifying(false)
        }
    }

    const handleMarkAsReady = async () => {
        if (!order) return

        setLoading(true)
        try {
            const { order: updatedOrder } = await ordersService.updateStatus(order.id, 'READY')
            toast.success('Pedido marcado como listo para retirar')
            setOrder(updatedOrder)
        } catch (error) {
            toast.error('Error al actualizar el estado')
        } finally {
            setLoading(false)
        }
    }

    const handleMarkAsDelivered = async () => {
        if (!order) return

        setLoading(true)
        try {
            const { order: updatedOrder } = await ordersService.updateStatus(order.id, 'COMPLETED')
            toast.success('Pedido entregado correctamente')
            setOrder(updatedOrder)
            setTimeout(() => {
                setOrder(null)
                setQrInput('')
            }, 2000)
        } catch (error) {
            toast.error('Error al marcar como entregado')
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

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString('es-AR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const canMarkReady = order && order.status === 'PREPARING'
    const canMarkDelivered = order && order.status === 'READY'
    const isCompleted = order && order.status === 'COMPLETED'

    // Limpiar scanner al desmontar
    useEffect(() => {
        return () => {
            if (scannerRef.current) {
                scannerRef.current.clear()
            }
        }
    }, [])

    return (
        <div className="p-6">
            <PageHeader
                title="Validar QR / Entregar Pedido"
                highlightedWord='QR / Entregar Pedido'
                description="Escanea el código QR o ingresa el número de pedido para validar la entrega"
            />

            <div className="grid gap-8 lg:grid-cols-2">
                {/* Left Side - QR Scanner */}
                <div>
                    <Card className="bg-gray-800/50 border-white/10 py-2">
                        <CardHeader>
                            <CardTitle className="text-white flex items-center gap-2 justify-between">
                                <span className="flex items-center gap-2">
                                    <Scan className="h-5 w-5 text-amber-400" />
                                    Escáner QR
                                </span>
                                {!scannerActive ? (
                                    <Button
                                        size="sm"
                                        onClick={startScanner}
                                        className="bg-amber-500 hover:bg-amber-600 text-gray-900"
                                    >
                                        <Camera className="h-4 w-4 mr-2" />
                                        Activar cámara
                                    </Button>
                                ) : (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={stopScanner}
                                        className="border-white/20 text-white/70 hover:text-white"
                                    >
                                        <CameraOff className="h-4 w-4 mr-2" />
                                        Detener cámara
                                    </Button>
                                )}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {scannerActive ? (
                                <div>
                                    <div
                                        id="qr-reader"
                                        className="w-full overflow-hidden rounded-lg"
                                        style={{ minHeight: '300px' }}
                                    />
                                    <p className="text-white/40 text-xs text-center mt-2">
                                        Coloca el código QR frente a la cámara
                                    </p>
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gray-700/50">
                                        <Smartphone className="h-12 w-12 text-white/40" />
                                    </div>
                                    <p className="mt-4 text-white/60 text-sm">
                                        Activa la cámara para escanear el código QR del cliente
                                    </p>
                                    <Button
                                        onClick={startScanner}
                                        className="mt-4 bg-amber-500 hover:bg-amber-600 text-gray-900"
                                    >
                                        <Camera className="h-4 w-4 mr-2" />
                                        Activar cámara
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Ingreso manual */}
                    <Card className="bg-gray-800/50 border-white/10 mt-4 py-4">
                        <CardHeader>
                            <CardTitle className="text-white flex items-center gap-2">
                                <QrCode className="h-5 w-5 text-amber-400" />
                                Ingreso manual
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="qrCode" className="text-white">Código del pedido</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="qrCode"
                                        placeholder="Ej: 001 o ID del pedido"
                                        value={qrInput}
                                        onChange={(e) => setQrInput(e.target.value)}
                                        className="bg-gray-900/50 border-white/10 text-white"
                                        onKeyDown={(e) => e.key === 'Enter' && handleVerifyOrder()}
                                    />
                                    <Button
                                        onClick={handleVerifyOrder}
                                        disabled={verifying}
                                        className="bg-amber-500 hover:bg-amber-600 text-gray-900"
                                    >
                                        {verifying ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <QrCode className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                                <p className="text-white/40 text-xs">
                                    Ingresa el número de pedido (ej: 001) o pega el código QR
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Side - Order Details */}
                <div>
                    {order ? (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Card className="bg-gray-800/50 border-white/10 py-4">
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="text-white flex items-center gap-2">
                                            <Package className="h-5 w-5 text-amber-400" />
                                            Pedido #{ordersService.formatOrderNumber(order.orderNumber)}
                                        </CardTitle>
                                        <Badge className={statusColors[order.status]}>
                                            {statusLabels[order.status]}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg">
                                        <User className="h-5 w-5 text-amber-400" />
                                        <div>
                                            <p className="text-white/50 text-sm">Cliente</p>
                                            <p className="text-white font-medium">{order.customerName}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg">
                                        <Phone className="h-5 w-5 text-amber-400" />
                                        <div>
                                            <p className="text-white/50 text-sm">Teléfono</p>
                                            <p className="text-white font-medium">{order.customerPhone}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg">
                                        <Clock className="h-5 w-5 text-amber-400" />
                                        <div>
                                            <p className="text-white/50 text-sm">Fecha y hora</p>
                                            <p className="text-white font-medium">{formatDate(order.createdAt)}</p>
                                        </div>
                                    </div>

                                    {order.branch && (
                                        <div className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg">
                                            <MapPin className="h-5 w-5 text-amber-400" />
                                            <div>
                                                <p className="text-white/50 text-sm">Sucursal</p>
                                                <p className="text-white font-medium">{order.branch.name}</p>
                                                <p className="text-white/60 text-xs">{order.branch.address}</p>
                                            </div>
                                        </div>
                                    )}

                                    <Separator className="bg-white/10" />

                                    <div>
                                        <h3 className="text-white font-medium mb-2">Productos</h3>
                                        <div className="space-y-2">
                                            {order.items.map((item, idx) => (
                                                <div key={idx} className="flex justify-between items-center p-2 bg-gray-900/50 rounded-lg">
                                                    <div>
                                                        <p className="text-white text-sm">{item.product?.name || 'Producto'}</p>
                                                        <p className="text-white/50 text-xs">Cantidad: {item.quantity}</p>
                                                        {item.notes && (
                                                            <p className="text-white/40 text-xs">Nota: {item.notes}</p>
                                                        )}
                                                    </div>
                                                    <p className="text-amber-400 text-sm font-medium">
                                                        {formatPrice((item.price || 0) * item.quantity)}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <Separator className="bg-white/10" />

                                    <div className="flex justify-between items-center">
                                        <span className="text-white font-semibold">Total</span>
                                        <span className="text-2xl font-bold text-amber-400">{formatPrice(order.total)}</span>
                                    </div>

                                    {!isCompleted && (
                                        <div className="flex gap-3 pt-2">
                                            {canMarkReady && (
                                                <Button
                                                    onClick={handleMarkAsReady}
                                                    disabled={loading}
                                                    className="flex-1 bg-orange-500 hover:bg-orange-600"
                                                >
                                                    <Coffee className="h-4 w-4 mr-2" />
                                                    Marcar como listo
                                                </Button>
                                            )}
                                            {canMarkDelivered && (
                                                <Button
                                                    onClick={handleMarkAsDelivered}
                                                    disabled={loading}
                                                    className="flex-1 bg-green-600 hover:bg-green-700"
                                                >
                                                    <CheckCircle className="h-4 w-4 mr-2" />
                                                    Confirmar entrega
                                                </Button>
                                            )}
                                            {order.status === 'PENDING' && (
                                                <div className="text-center w-full text-yellow-400 text-sm">
                                                    <Clock className="h-4 w-4 inline mr-1" />
                                                    Pendiente de confirmación
                                                </div>
                                            )}
                                            {order.status === 'PENDING_PAYMENT' && (
                                                <div className="text-center w-full text-yellow-400 text-sm">
                                                    <Clock className="h-4 w-4 inline mr-1" />
                                                    Pendiente de pago
                                                </div>
                                            )}
                                            {order.status === 'CONFIRMED' && (
                                                <div className="text-center w-full text-blue-400 text-sm">
                                                    <Coffee className="h-4 w-4 inline mr-1" />
                                                    Esperando inicio de preparación
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {isCompleted && (
                                        <div className="text-center p-4 bg-green-500/20 rounded-lg">
                                            <CheckCircle className="h-8 w-8 text-green-400 mx-auto mb-2" />
                                            <p className="text-green-400 font-medium">Pedido entregado</p>
                                            <p className="text-white/60 text-sm">El cliente ya recibió su pedido</p>
                                        </div>
                                    )}

                                    {order.qrCode && !isCompleted && (
                                        <div className="text-center pt-2">
                                            <p className="text-white/40 text-xs mb-2">Código QR del pedido</p>
                                            <img src={order.qrCode} alt="QR Code" className="w-24 h-24 mx-auto opacity-50" />
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </motion.div>
                    ) : (
                        <Card className="bg-gray-800/50 border-white/10">
                            <CardContent className="py-12 text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-700/50">
                                    <QrCode className="h-8 w-8 text-white/40" />
                                </div>
                                <p className="mt-4 text-white font-medium">Esperando código</p>
                                <p className="mt-1 text-white/50 text-sm">
                                    Escanea el QR o ingresa el código manualmente
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    )
}
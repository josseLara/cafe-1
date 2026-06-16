'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Package,
  Users,
  TrendingUp,
  LogOut,
  Menu,
  X,
  Coffee,
  MapPin,
  QrCode,
  List,
  Earth,
  CookingPot
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { authService } from '@/lib/api/api-auth'

const menuItems = [
  {
    name: 'Dashboard',
    icon: LayoutDashboard,
    href: '/dashboard',
  },
  {
    name: 'Productos',
    icon: Package,
    href: '/dashboard/products',
  },
  {
    name: 'Usuarios',
    icon: Users,
    href: '/dashboard/users',
  },
  {
    name: 'Ventas',
    icon: TrendingUp,
    href: '/dashboard/sales',
  },
  {
    name: 'Mesas',
    icon: Coffee,
    href: '/dashboard/tables',
  },
  {
    name: 'Sucursales',
    icon: MapPin,
    href: '/dashboard/branches',
  },
  {
    name: 'Pedidos Online',
    icon: Package,
    href: '/dashboard/orders',
  },
  {
    name: 'Menú del Día',
    icon: CookingPot,
    href: '/dashboard/menu',
  },
  {
    name: 'Validar QR',
    icon: QrCode,
    href: '/dashboard/validate-qr',
  }
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [showLogoutDialog, setShowLogoutDialog] = useState(false)

  const handleLogout = async () => {
    await authService.logout()
    router.push('/login')
    router.refresh()
  }

  return (
    <>
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 80 : 280 }}
        className="relative bg-gray-900/50 backdrop-blur-xl border-r border-white/10 flex flex-col h-full"
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <motion.div
                whileHover={{ rotate: 15, scale: 1.1 }}
                transition={{ type: "spring", stiffness: 400 }}
                className="flex h-10 w-10 items-center justify-center rounded-md bg-primary shadow-lg shadow-primary/20"
              >
                <Coffee className="h-5 w-5 text-primary-foreground" />
              </motion.div>
              <span className="text-white font-semibold">Reba Admin</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-white/70 hover:text-white"
          >
            {isCollapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-3 space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`)
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full justify-start gap-3 text-white/70 hover:text-white hover:bg-white/10 transition-all mb-1",
                    isActive && "bg-white/10 text-amber-400",
                    isCollapsed ? "px-2" : "px-3"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {!isCollapsed && <span>{item.name}</span>}
                </Button>
              </Link>
            )
          })}
        </nav>

        {/* Footer del sidebar */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <Button
            variant="ghost"
            onClick={() => setShowLogoutDialog(true)}
            className={cn(
              "w-full justify-start gap-3 text-white/70 hover:text-white hover:bg-white/10",
              isCollapsed ? "px-2" : "px-3"
            )}
          >
            <LogOut className="h-4 w-4" />
            {!isCollapsed && <span>Cerrar Sesión</span>}
          </Button>
        </div>
      </motion.aside>

      {/* Dialog de confirmación */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent className="bg-gray-800 border-white/20 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>¿Cerrar sesión?</AlertDialogTitle>
            <AlertDialogDescription className="text-white/60">
              ¿Estás seguro que deseas cerrar sesión? Deberás iniciar sesión nuevamente para acceder al dashboard.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-gray-700 text-white hover:bg-gray-600 border-white/20">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleLogout}
              className="bg-red-500 text-white hover:bg-red-600"
            >
              Cerrar Sesión
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
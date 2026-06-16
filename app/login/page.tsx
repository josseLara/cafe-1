// app/login/page.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Coffee, Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, Users, Star, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { authService } from '@/lib/api/api-auth'

export default function LoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: 'admin@mail.com',
    password: '123456',
  })
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await authService.login(formData)
      router.push('/dashboard')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión')
      toast.error(err.message || 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body flex overflow-hidden">
      {/* Left Side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, type: "spring" }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-md bg-primary shadow-lg shadow-primary/20 mb-4"
            >
              <Coffee className="w-8 h-8 text-primary-foreground" />
            </motion.div>
            <h1 className="font-title text-3xl font-normal text-foreground tracking-wide mb-2">
              Bienvenido
            </h1>
            <p className="text-sm italic text-muted-foreground">Ingresa a tu cuenta para continuar</p>
          </div>

          {/* Form Card */}
          <Card className="bg-card border-border shadow-xl rounded-lg">
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-md p-3 text-xs"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Email Field */}
                <div className="space-y-2">
                  <label className="font-title text-[10px] tracking-[0.15em] uppercase text-muted-foreground">
                    Correo electrónico
                  </label>
                  <div className="relative group">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors w-4 h-4" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
                      placeholder="admin@ejemplo.com"
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <label className="font-title text-[10px] tracking-[0.15em] uppercase text-muted-foreground">
                    Contraseña
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors w-4 h-4" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-10 pr-12 py-2.5 bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
                      placeholder="••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Forgot Password */}
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded border-border bg-background text-primary focus:ring-primary" />
                    <span className="text-xs text-muted-foreground">Recordarme</span>
                  </label>
                  <Link 
                    href="/forgot-password" 
                    className="text-xs text-primary hover:text-primary/80 transition-colors"
                  >
                    ¿Olvidaste tu contraseña?
                  </Link>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary hover:bg-primary/80 text-primary-foreground font-title text-[11px] tracking-[0.15em] uppercase py-5 rounded-md transition-all"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Iniciando sesión...
                    </div>
                  ) : (
                    <>
                      Iniciar Sesión
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Features */}
          <div className="mt-8 grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 mb-2">
                <Sparkles className="w-4 h-4 text-primary" />
              </div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Acceso Seguro</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 mb-2">
                <Users className="w-4 h-4 text-primary" />
              </div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Gestión Completa</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 mb-2">
                <Heart className="w-4 h-4 text-primary" />
              </div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Soporte 24/7</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Right Side - Hero Image & Info */}
      <div className="hidden lg:flex flex-1 relative bg-gradient-to-br from-primary/5 to-background items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-background/90" />
          <img
            src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&h=1600&fit=crop"
            alt="Coffee background"
            className="w-full h-full object-cover"
          />
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative z-10 text-center max-w-md"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/20 backdrop-blur-sm mb-5">
            <Coffee className="w-7 h-7 text-primary" />
          </div>
          <h2 className="font-title text-2xl font-normal text-white mb-3 tracking-wide">
            Café de especialidad
          </h2>
          <p className="text-white/70 text-sm italic mb-5">
            Descubre nuestra selección de cafés de origen único, tostados artesanalmente para brindarte la mejor experiencia.
          </p>
          <div className="flex items-center justify-center gap-1 text-primary">
            <Star className="w-4 h-4 fill-primary" />
            <Star className="w-4 h-4 fill-primary" />
            <Star className="w-4 h-4 fill-primary" />
            <Star className="w-4 h-4 fill-primary" />
            <Star className="w-4 h-4 fill-primary" />
          </div>
          <p className="text-white/40 text-xs mt-2">
            +500 clientes satisfechos
          </p>
        </motion.div>

        {/* Decorative elements */}
        <div className="absolute bottom-8 left-8 right-8 text-center">
          <p className="text-white/20 text-[10px] tracking-wide">
            © {new Date().getFullYear()} Puerta del Sol - Todos los derechos reservados
          </p>
        </div>
      </div>
    </div>
  )
}
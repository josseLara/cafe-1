// components/footer.tsx
'use client'

import { useState } from 'react'
import Link from "next/link"
import { Coffee, Instagram, Facebook, Twitter, Mail, Phone, MapPin, ArrowUpRight, Sparkles, Heart } from "lucide-react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

const footerLinks = {
  navegacion: [
    { label: "Inicio", href: "/" },
    { label: "Menú", href: "/menu" },
    { label: "Sucursales", href: "/sucursales" },
    { label: "Mesas", href: "/mesas" },
    { label: "Mi Pedido", href: "/carrito" },
  ],
  legal: [
    { label: "Términos y Condiciones", href: "#" },
    { label: "Política de Privacidad", href: "#" },
    { label: "Facturación", href: "#" },
  ],
}

const socialLinks = [
  { icon: Instagram, href: "#", label: "Instagram", color: "hover:text-pink-500" },
  { icon: Facebook, href: "#", label: "Facebook", color: "hover:text-blue-500" },
  { icon: Twitter, href: "#", label: "Twitter", color: "hover:text-sky-400" },
]

export function Footer() {
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) {
      toast.error("Ingresa tu email para suscribirte")
      return
    }
    setIsSubmitting(true)
    // Aquí iría la lógica de suscripción
    setTimeout(() => {
      toast.success("¡Suscripción exitosa! Revisa tu correo")
      setEmail("")
      setIsSubmitting(false)
    }, 1000)
  }

  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-card border-t border-border relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-accent/5 rounded-full blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Newsletter Section */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 py-8 border-b border-border">
          <div>
            <p className="font-title text-[10px] tracking-[0.25em] text-primary uppercase mb-1">Newsletter</p>
            <h3 className="font-title text-xl font-normal text-foreground tracking-wide">Suscribite a nuestras novedades</h3>
            <p className="text-sm italic text-muted-foreground mt-1">Ofertas exclusivas y novedades sobre nuestros productos</p>
          </div>
          <form onSubmit={handleSubscribe} className="flex">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              className="px-4 py-2.5 bg-background border border-r-0 border-border rounded-l-md text-foreground text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors w-56"
            />
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="rounded-l-none rounded-r-md px-5 bg-primary hover:bg-primary/80 text-primary-foreground font-title text-[10px] tracking-[0.15em] uppercase"
            >
              {isSubmitting ? "Enviando..." : "Suscribirse"}
            </Button>
          </form>
        </div>

        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 gap-8 py-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-5">
            <Link href="/" className="flex items-center gap-3 group">
              <motion.div
                whileHover={{ rotate: 15 }}
                className="flex h-10 w-10 items-center justify-center rounded bg-primary"
              >
                <Coffee className="h-5 w-5 text-primary-foreground" />
              </motion.div>
              <div>
                <span className="font-title text-base font-semibold tracking-wide text-foreground">Puerta del Sol</span>
                <p className="text-xs italic text-muted-foreground">Buenos Aires · Desde 2016</p>
              </div>
            </Link>
            <p className="text-sm italic text-muted-foreground leading-relaxed">
              El mejor café argentino con tradición, calidad y sabor en cada taza. Descubrí nuestra pasión por el café.
            </p>
            <div className="flex gap-2">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex h-8 w-8 items-center justify-center rounded border border-border bg-background text-muted-foreground transition-colors hover:border-primary ${social.color}`}
                >
                  <social.icon className="h-4 w-4" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Navigation Column */}
          <div>
            <h3 className="font-title text-[10px] tracking-[0.22em] text-primary uppercase mb-4 pb-2 border-b border-border">
              Navegación
            </h3>
            <ul className="space-y-0">
              {footerLinks.navegacion.map((link) => (
                <li key={link.label} className="border-b border-border/50 last:border-none">
                  <Link
                    href={link.href}
                    className="group flex items-center justify-between py-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-3 w-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h3 className="font-title text-[10px] tracking-[0.22em] text-primary uppercase mb-4 pb-2 border-b border-border">
              Contacto
            </h3>
            <ul className="space-y-0">
              <li className="flex items-center gap-3 py-2 border-b border-border/50">
                <Phone className="h-4 w-4 text-primary shrink-0" />
                <a href="tel:+541148215555" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  +54 11 4821-5555
                </a>
              </li>
              <li className="flex items-center gap-3 py-2 border-b border-border/50">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <a href="mailto:info@puertadelsol.com.ar" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  info@puertadelsol.com.ar
                </a>
              </li>
              <li className="flex items-start gap-3 py-2">
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span className="text-sm text-muted-foreground">
                  Av. Santa Fe 3253<br />Palermo, CABA
                </span>
              </li>
            </ul>
          </div>

          {/* Hours Column */}
          <div>
            <h3 className="font-title text-[10px] tracking-[0.22em] text-primary uppercase mb-4 pb-2 border-b border-border">
              Horarios
            </h3>
            <ul className="space-y-0">
              <li className="flex items-center justify-between py-2 border-b border-border/50">
                <span className="text-sm italic text-muted-foreground">Lun — Vie</span>
                <span className="text-sm font-medium text-foreground">7:00 — 22:00</span>
              </li>
              <li className="flex items-center justify-between py-2 border-b border-border/50">
                <span className="text-sm italic text-muted-foreground">Sábados</span>
                <span className="text-sm font-medium text-foreground">8:00 — 23:00</span>
              </li>
              <li className="flex items-center justify-between py-2 border-b border-border/50">
                <span className="text-sm italic text-muted-foreground">Domingos</span>
                <span className="text-sm font-medium text-foreground">9:00 — 21:00</span>
              </li>
              <li className="flex items-center justify-between pt-3 mt-1 border-t border-border">
                <span className="text-xs italic text-muted-foreground">Feriados</span>
                <span className="text-xs text-muted-foreground">Consultar</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 pb-4 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs italic text-muted-foreground/60">
            © {currentYear} Puerta del Sol. Todos los derechos reservados.
          </p>
          <div className="flex gap-4">
            {footerLinks.legal.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-[10px] tracking-[0.12em] uppercase font-title text-muted-foreground/60 hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom Ornament */}
        <div className="text-center py-3 text-border text-sm tracking-[8px] border-t border-border">
          — ✦ —
        </div>
      </div>
    </footer>
  )
}
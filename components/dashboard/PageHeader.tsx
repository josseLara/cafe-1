'use client'

import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  highlightedWord?: string
  description: string
  action?: {
    label: string
    icon?: ReactNode
    onClick: () => void
    disabled?: boolean
    variant?: 'default' | 'outline'
  }
  actions?: Array<{
    label: string
    icon?: ReactNode
    onClick: () => void
    disabled?: boolean
    variant?: 'default' | 'outline'
  }>
  className?: string
}

// components/dashboard/PageHeader.tsx (actualizado)
interface PageHeaderProps {
  title: string
  highlightedWord?: string
  description: string
  action?: {
    label: string
    icon?: ReactNode
    onClick: () => void
    disabled?: boolean
    variant?: 'default' | 'outline'
  }
  actions?: Array<{
    label: string
    icon?: ReactNode
    onClick: () => void
    disabled?: boolean
    variant?: 'default' | 'outline'
  }>
  extra?: ReactNode  // <-- Nuevo prop para contenido adicional
  className?: string
}

export function PageHeader({
  title,
  highlightedWord,
  description,
  action,
  actions,
  extra,
  className
}: PageHeaderProps) {
  const titleParts = highlightedWord && title.includes(highlightedWord)
    ? title.split(highlightedWord)
    : null

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-white/10",
        className
      )}
    >
      <div>
        <h1 className="text-2xl font-light text-white tracking-tight">
          {titleParts ? (
            <>
              {titleParts[0]}
              <span className="text-amber-400 font-medium italic">{highlightedWord}</span>
              {titleParts[1]}
            </>
          ) : (
            title
          )}
        </h1>
        <p className="text-white/40 text-xs mt-1">{description}</p>
      </div>
      
      <div className="flex items-center gap-3">
        {/* Contenido extra (WebSocket status, etc.) */}
        {extra}
        
        {/* Acción única */}
        {action && (
          <Button
            variant={action.variant || 'outline'}
            onClick={action.onClick}
            disabled={action.disabled}
            className="border-white/20 text-white/70 hover:text-white hover:bg-white/5 text-sm h-9"
          >
            {action.icon && <span className="mr-2">{action.icon}</span>}
            {action.label}
          </Button>
        )}
        
        {/* Múltiples acciones */}
        {actions && actions.map((btn, idx) => (
          <Button
            key={idx}
            variant={btn.variant || 'outline'}
            onClick={btn.onClick}
            disabled={btn.disabled}
            className="border-white/20 text-white/70 hover:text-white hover:bg-white/5 text-sm h-9"
          >
            {btn.icon && <span className="mr-2">{btn.icon}</span>}
            {btn.label}
          </Button>
        ))}
      </div>
    </motion.div>
  )
}
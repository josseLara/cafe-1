'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { dailyMenuService } from '@/lib/api/api-menu'
import Loading from '@/components/dashboard/Loading'
import { MenuForm } from '../../component/MenuForm'

export default function EditMenuPage() {
  const params = useParams()
  const [menu, setMenu] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMenu()
  }, [])

  const loadMenu = async () => {
    try {
      const response:any = await dailyMenuService.getById(params.id as string)
      setMenu(response.menu)
    } catch (error) {
      console.error('Error loading menu:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Loading />

  return <MenuForm menu={menu as any} isEditing />
}
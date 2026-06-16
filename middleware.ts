import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getAuthUser } from '@/lib/auth'

export const config = {
  matcher: [
    '/api/((?!auth).*)',
  ],
}

// Rutas públicas (sin autenticación)
function isPublicRoute(pathname: string, method: string): boolean {
  if (pathname.includes('/auth/login')) return true
  if (pathname.includes('/auth/register')) return true
  if (pathname.includes('/auth/refresh')) return true
  if (pathname.includes('/auth/logout')) return true
  
  // GET products (Soporta /api/products y /api/v1/products)
  if (method === 'GET' && (pathname === '/api/products' || pathname === '/api/v1/products')) {
    return true
  }
  // GET product by id
  if (method === 'GET' && (pathname.match(/^\/api\/products\/[^/]+$/) || pathname.match(/^\/api\/v1\/products\/[^/]+$/))) {
    return true
  }
  // GET menu/today
  if (method === 'GET' && (pathname === '/api/menu/today' || pathname === '/api/v1/menu/today')) {
    return true
  }
  // GET menu/date/[fecha] - Público para cualquier fecha (Ej: /api/v1/menu/date/2026-05-28)
  if (method === 'GET' && (pathname.match(/^\/api\/menu\/date\/[^/]+$/) || pathname.match(/^\/api\/v1\/menu\/date\/[^/]+$/))) {
    return true
  }
  // GET branches (Soporta /api/branches y /api/v1/branches)
  if (method === 'GET' && (pathname === '/api/branches' || pathname === '/api/v1/branches')) {
    return true
  }
  // GET branch by id
  if (method === 'GET' && (pathname.match(/^\/api\/branches\/[^/]+$/) || pathname.match(/^\/api\/v1\/branches\/[^/]+$/))) {
    return true
  }
  // GET orders (tracking por query params)
  if (method === 'GET' && (pathname === '/api/orders' || pathname === '/api/v1/orders')) {
    return true
  }
  // GET order by id (tracking público)
  if (method === 'GET' && (pathname.match(/^\/api\/orders\/[^/]+$/) || pathname.match(/^\/api\/v1\/orders\/[^/]+$/))) {
    return true
  }
  // POST orders (creación de pedido del cliente)
  if (method === 'POST' && (pathname === '/api/orders' || pathname === '/api/v1/orders')) {
    return true
  }
  // POST stripe/orders/create-with-payment
  if (method === 'POST' && (pathname === '/api/stripe/orders/create-with-payment' || pathname === '/api/v1/stripe/orders/create-with-payment')) {
    return true
  }
  // POST stripe/create-checkout
  if (method === 'POST' && (pathname === '/api/stripe/create-checkout' || pathname === '/api/v1/stripe/create-checkout')) {
    return true
  }
  // POST stripe/webhook
  if (method === 'POST' && (pathname === '/api/stripe/webhook' || pathname === '/api/v1/stripe/webhook')) {
    return true
  }
  // GET payment success/cancel
  if (method === 'GET' && pathname.startsWith('/payment/')) {
    return true
  }
  return false
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method;
  
  if (isPublicRoute(pathname, method)) {
    return NextResponse.next()
  }

  const authUser = await getAuthUser(request)
  
  if (!authUser) {
    return NextResponse.json(
      { error: 'No autorizado. Inicia sesión primero.' },
      { status: 401 }
    )
  }

  // Rutas protegidas para ADMIN (versión estándar y v1)
  const isAdminRoute = pathname.startsWith('/api/admin') || pathname.startsWith('/api/v1/admin') ||
                       pathname.startsWith('/api/customers') || pathname.startsWith('/api/v1/customers') ||
                       pathname.startsWith('/api/sales') || pathname.startsWith('/api/v1/sales') ||
                       pathname.startsWith('/api/users') || pathname.startsWith('/api/v1/users') ||
                       pathname.startsWith('/api/tables') || pathname.startsWith('/api/v1/tables') ||
                       ((pathname.startsWith('/api/products') || pathname.startsWith('/api/v1/products')) && method !== 'GET') ||
                       ((pathname.startsWith('/api/branches') || pathname.startsWith('/api/v1/branches')) && method !== 'GET') ||
                       ((pathname.startsWith('/api/orders') || pathname.startsWith('/api/v1/orders')) && method !== 'GET' && method !== 'POST')

  if (isAdminRoute && authUser.role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Acceso denegado. Se requieren permisos de administrador.' },
      { status: 403 }
    )
  }

  return NextResponse.next()
}
import bcrypt from 'bcryptjs'
import * as jose from 'jose'
import { NextRequest, NextResponse } from 'next/server'

// Convertimos la clave secreta en un buffer de bytes requerido por jose
const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'tu_clave_secreta_super_segura')
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

export interface JWTPayload extends jose.JWTPayload {
  userId: string
  email: string
  role: string
}

// Hashear contraseña (Registro)
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

// Verificar contraseña (Login)
export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

// Generar Token (Ahora es ASÍNCRONO, requiere poner 'await' al llamarlo)
export async function generateToken(payload: Omit<JWTPayload, 'exp' | 'iat'>): Promise<string> {
  return await new jose.SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRES_IN)
    .sign(JWT_SECRET)
}

// Verificar Token (Asíncrono y compatible con el Edge Runtime de Next.js)
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  // Control de daños: Si es un string vacío, un error de promise roto o no tiene formato JWT, salimos elegantemente
  if (!token || token === 'undefined' || token === '[object Promise]' || token.split('.').length !== 3) {
    console.warn('⚠️ [verifyToken] Token omitido por formato inválido o corrupto.')
    return null
  }

  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET)
    return payload as JWTPayload
  } catch (error) {
    console.error('❌ [verifyToken] Error al validar la firma o expiración del JWT.')
    return null
  }
}

// Obtener usuario autenticado desde una petición de API
export async function getAuthUser(request: NextRequest) {
  let token: string | undefined = undefined

  // 1. Intentar desde Headers (Authorization: Bearer <token>)
  const authHeader = request.headers.get('Authorization')
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim()
  }

  // 2. Intentar desde Cookies nativas
  if (!token) {
    token = request.cookies.get('auth-token')?.value
  }

  if (!token) return null
  
  // Como verifyToken es async, esperamos su resolución
  return await verifyToken(token)
}

// Guardar cookie en la respuesta desde el Servidor
export function setAuthCookie(response: NextResponse, token: string) {
  response.cookies.set('auth-token', token, {
    httpOnly: false, // Permitimos lectura en cliente para que httpClient.ts lo envíe en los headers
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 días
    path: '/',
  })
}

// Eliminar cookie (Logout)
export function removeAuthCookie(response: NextResponse) {
  response.cookies.delete('auth-token')
}
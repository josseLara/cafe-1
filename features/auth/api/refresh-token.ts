import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken, generateToken } from '@/lib/auth';
import { findUserById } from '../data-access/auth.repository';

export async function handleRefreshToken(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    
    // Extraer el refresh token de la cookie
    const refreshToken = cookieStore.get('refresh-token')?.value;

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'No se encontró el token de actualización' },
        { status: 401 }
      );
    }

    // Verificar el refresh token
    const decoded = await verifyToken(refreshToken);

    if (!decoded || !decoded.userId) {
      const failResponse = NextResponse.json(
        { error: 'Token de actualización inválido o expirado' },
        { status: 401 }
      );
      failResponse.cookies.delete('auth-token');
      failResponse.cookies.delete('refresh-token');
      return failResponse;
    }

    // Buscar al usuario
    const user = await findUserById(decoded.userId);

    if (!user) {
      const failResponse = NextResponse.json(
        { error: 'El usuario ya no existe' },
        { status: 401 }
      );
      failResponse.cookies.delete('auth-token');
      failResponse.cookies.delete('refresh-token');
      return failResponse;
    }

    // Generar nuevo access token
    const newToken = await generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Generar nuevo refresh token (rotación)
    const newRefreshToken = await generateToken({
      userId: user.id,
      isRefreshToken: true,
    });

    // Preparar respuesta
    const nextResponse = NextResponse.json({
      success: true,
      token: newToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    // Actualizar cookies
    nextResponse.cookies.set('auth-token', newToken, {
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 días
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
    });

    nextResponse.cookies.set('refresh-token', newRefreshToken, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 días
    });

    return nextResponse;
  } catch (error) {
    console.error('Error en refresh token:', error);
    return NextResponse.json(
      { error: 'Error interno en el servidor' },
      { status: 500 }
    );
  }
}
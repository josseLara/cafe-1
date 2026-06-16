import { NextRequest, NextResponse } from 'next/server';
import { findUserByEmail } from '../data-access/auth.repository';
import { loginSchema } from '../schemas/auth.schema';
import { verifyPassword, generateToken, setAuthCookie } from '@/lib/auth';

export async function handleLogin(request: NextRequest) {
  try {
    const body = await request.json();
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    const { email, password } = result.data;

    // Buscar usuario
    const user = await findUserByEmail(email);
    if (!user) {
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      );
    }

    // Validar contraseña
    const isMatch = await verifyPassword(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      );
    }

    // Generar token
    const token = await generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Generar refresh token
    const refreshToken = await generateToken({
      userId: user.id,
      isRefreshToken: true,
    });

    // Crear respuesta
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token,
    });

    // Establecer cookies
    setAuthCookie(response, token);
    
    // Establecer refresh token cookie
    response.cookies.set('refresh-token', refreshToken, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 días
    });

    return response;
  } catch (error) {
    console.error('Error en login:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
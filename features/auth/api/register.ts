import { NextRequest, NextResponse } from 'next/server';
import { registerSchema } from '../schemas/auth.schema';
import { createUser, checkEmailExists } from '../data-access/auth.repository';
import { hashPassword, generateToken, setAuthCookie } from '@/lib/auth';

export async function handleRegister(request: NextRequest) {
  try {
    const body = await request.json();
    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    const validatedData = result.data;

    // Verificar si el usuario ya existe
    const emailExists = await checkEmailExists(validatedData.email);
    if (emailExists) {
      return NextResponse.json(
        { error: 'El email ya está registrado' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedData.password);

    // Crear usuario
    const user = await createUser({
      email: validatedData.email,
      password: hashedPassword,
      name: validatedData.name,
    });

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

    const response = NextResponse.json(
      {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        token,
      },
      { status: 201 }
    );

    // Establecer cookies
    setAuthCookie(response, token);
    response.cookies.set('refresh-token', refreshToken, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 días
    });

    return response;
  } catch (error) {
    console.error('Error en registro:', error);
    return NextResponse.json(
      { error: 'Error en el servidor' },
      { status: 500 }
    );
  }
}
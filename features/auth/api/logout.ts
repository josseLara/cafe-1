import { NextResponse } from 'next/server';
import { removeAuthCookie } from '@/lib/auth';

export async function handleLogout() {
  const response = NextResponse.json(
    { success: true, message: 'Logout exitoso' },
    { status: 200 }
  );
  
  // Eliminar cookies de autenticación
  removeAuthCookie(response);
  response.cookies.delete('refresh-token');
  
  return response;
}
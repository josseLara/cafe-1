import { NextRequest } from 'next/server';
import { handleLogin } from '@/features/auth/api/login';

export async function POST(request: NextRequest) {
  return handleLogin(request);
}
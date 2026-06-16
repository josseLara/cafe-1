import { NextRequest } from 'next/server';
import { handleRegister } from '@/features/auth/api/register';

export async function POST(request: NextRequest) {
  return handleRegister(request);
}
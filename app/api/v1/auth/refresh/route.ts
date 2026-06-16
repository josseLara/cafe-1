import { NextRequest } from 'next/server';
import { handleRefreshToken } from '@/features/auth/api/refresh-token';

export async function POST(request: NextRequest) {
  return handleRefreshToken(request);
}
import { NextRequest } from 'next/server';
import { handleGetMe } from '@/features/auth/api/get-me';

export async function GET(request: NextRequest) {
  return handleGetMe(request);
}
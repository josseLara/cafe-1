import { NextRequest } from 'next/server';
import { handleGetTodayMenu } from '@/features/menu/api/get-today-menu';

export async function GET(request: NextRequest) {
  return handleGetTodayMenu(request);
}
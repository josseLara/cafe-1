import { NextRequest } from 'next/server';
import { handleGetWeeklyMenus } from '@/features/menu/api/get-weekly-menus';

export async function GET(request: NextRequest) {
  return handleGetWeeklyMenus(request);
}
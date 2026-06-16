import { NextRequest } from 'next/server';
import { handleGetDailyMenus } from '@/features/menu/api/get-daily-menus';
import { handleCreateDailyMenu } from '@/features/menu/api/create-daily-menu';

export async function GET(request: NextRequest) {
  return handleGetDailyMenus(request);
}

export async function POST(request: NextRequest) {
  return handleCreateDailyMenu(request);
}
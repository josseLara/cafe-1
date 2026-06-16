import { NextRequest } from 'next/server';
import { handleCopyDailyMenu } from '@/features/menu/api/copy-daily-menu';

export async function POST(request: NextRequest) {
  return handleCopyDailyMenu(request);
}
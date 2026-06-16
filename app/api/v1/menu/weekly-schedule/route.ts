import { NextRequest } from 'next/server';
import { handleSaveWeeklySchedule } from '@/features/menu/api/save-weekly-schedule';

export async function POST(request: NextRequest) {
  return handleSaveWeeklySchedule(request);
}
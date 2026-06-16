import { NextRequest, NextResponse } from 'next/server';
import { handleGetDailyMenuById } from '@/features/menu/api/get-daily-menu-by-id';
import { handleUpdateDailyMenu } from '@/features/menu/api/update-daily-menu';
import { handleDeleteDailyMenu } from '@/features/menu/api/delete-daily-menu';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleGetDailyMenuById(request, id);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleUpdateDailyMenu(request, id);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleDeleteDailyMenu(request, id);
}
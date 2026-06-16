import { NextRequest, NextResponse } from 'next/server';
import { handleGetTables } from '@/features/tables/api/get-tables';
import { handleCreateTable } from '@/features/tables/api/create-table';
import { handleUpdateTablesBulk } from '@/features/tables/api/update-tables-bulk';
import { handleInitializeTables } from '@/features/tables/api/initialize-tables';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const isInit = searchParams.get('init') === 'true';
  
  if (isInit) {
    return handleInitializeTables(request);
  }
  
  return handleGetTables(request);
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const isInit = searchParams.get('init') === 'true';
  
  if (isInit) {
    return handleInitializeTables(request);
  }
  
  return handleCreateTable(request);
}

export async function PUT(request: NextRequest) {
  return handleUpdateTablesBulk(request);
}
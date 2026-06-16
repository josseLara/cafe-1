import { NextRequest } from 'next/server';
import { handleGetSales } from '@/features/sales/api/get-sales';
import { handleCreateSale } from '@/features/sales/api/create-sale';
import { handleGetSalesStats } from '@/features/sales/api/get-sales-stats';
import { handleExportSales } from '@/features/sales/api/export-sales';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const isStats = searchParams.get('stats') === 'true';
  const isExport = searchParams.get('export') === 'excel';
  
  if (isExport) {
    return handleExportSales(request);
  }
  
  if (isStats) {
    return handleGetSalesStats(request);
  }
  
  return handleGetSales(request);
}

export async function POST(request: NextRequest) {
  return handleCreateSale(request);
}
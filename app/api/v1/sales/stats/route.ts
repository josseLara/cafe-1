import { NextRequest } from 'next/server';
import { handleGetSalesStats } from '@/features/sales/api/get-sales-stats';

export async function GET(request: NextRequest) {
  return handleGetSalesStats(request);
}
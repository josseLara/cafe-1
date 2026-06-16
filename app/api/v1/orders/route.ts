import { NextRequest, NextResponse } from 'next/server';
import { handleGetOrders } from '@/features/orders/api/get-orders';
import { handleCreateOrder } from '@/features/orders/api/create-order';

export async function GET(request: NextRequest) {
  return handleGetOrders(request);
}

export async function POST(request: NextRequest) {
  return handleCreateOrder(request);
}
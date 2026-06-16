import { NextRequest } from 'next/server';
import { handleGetOrderById } from '@/features/orders/api/get-order-by-id';
import { handleUpdateOrder } from '@/features/orders/api/update-order';
import { handleDeleteOrder } from '@/features/orders/api/delete-order';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleGetOrderById(request, id);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleUpdateOrder(request, id);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleDeleteOrder(request, id);
}
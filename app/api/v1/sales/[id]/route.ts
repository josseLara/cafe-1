import { NextRequest } from 'next/server';
import { handleGetSaleById } from '@/features/sales/api/get-sale-by-id';
import { handleUpdateSale } from '@/features/sales/api/update-sale';
import { handleDeleteSale } from '@/features/sales/api/delete-sale';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleGetSaleById(request, id);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleUpdateSale(request, id);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleDeleteSale(request, id);
}
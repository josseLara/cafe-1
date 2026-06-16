import { NextRequest } from 'next/server';
import { handleGetProductById } from '@/features/products/api/get-product-by-id';
import { handleUpdateProduct } from '@/features/products/api/update-product';
import { handleDeleteProduct } from '@/features/products/api/delete-product';
import { handleTogglePublish } from '@/features/products/api/toggle-publish';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleGetProductById(request, id);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleUpdateProduct(request, id);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleTogglePublish(request, id);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleDeleteProduct(request, id);
}
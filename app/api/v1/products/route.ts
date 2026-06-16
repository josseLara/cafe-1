import { NextRequest, NextResponse } from 'next/server';
import { handleGetProducts } from '@/features/products/api/get-products';
import { handleCreateProduct } from '@/features/products/api/create-product';
import { handleExportProducts } from '@/features/products/api/export-products';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const exportExcel = searchParams.get('export') === 'excel';
  // Si se solicita exportar a Excel
  if (exportExcel) {
    return handleExportProducts(request);
  }
  // Si no, devolver JSON normalmente
  return handleGetProducts(request);
}

export async function POST(request: NextRequest) {
  return handleCreateProduct(request);
}
import { NextRequest } from 'next/server';
import { handleCreateDiscount } from '@/features/menu/api/create-discount';

export async function POST(request: NextRequest) {
  return handleCreateDiscount(request);
}
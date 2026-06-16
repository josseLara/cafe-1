import { NextRequest, NextResponse } from 'next/server';
import { handleValidateCoupon } from '@/features/menu/api/validate-coupon';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  return handleValidateCoupon(request, code);
}
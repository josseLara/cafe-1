import { handleCreateBranch } from '@/features/branch/api/create-branch';
import { handleGetBranches } from '@/features/branch/api/get-branches';
import { handleReorderBranches } from '@/features/branch/api/reorder-branches';
import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  return handleGetBranches(request);
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const isReorder = searchParams.get('reorder') === 'true';
  
  if (isReorder) {
    return handleReorderBranches(request);
  }
  
  return handleCreateBranch(request);
}

export async function PUT(request: NextRequest) {
  return handleReorderBranches(request);
}
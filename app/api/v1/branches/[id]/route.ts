import { handleDeleteBranch } from '@/features/branch/api/delete-branch';
import { handleGetBranchById } from '@/features/branch/api/get-branch-by-id';
import { handleUpdateBranch } from '@/features/branch/api/update-branch';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleGetBranchById(request, id);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleUpdateBranch(request, id);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleDeleteBranch(request, id);
}
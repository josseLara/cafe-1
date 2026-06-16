import { NextRequest, NextResponse } from 'next/server';
import { handleGetUserById } from '@/features/users/api/get-user-by-id';
import { handleUpdateUser } from '@/features/users/api/update-user';
import { handleDeleteUser } from '@/features/users/api/delete-user';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleGetUserById(request, id);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleUpdateUser(request, id);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleDeleteUser(request, id);
}
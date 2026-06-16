import { NextRequest, NextResponse } from 'next/server';
import { handleGetUsers } from '@/features/users/api/get-users';
import { handleCreateUser } from '@/features/users/api/create-user';

export async function GET(request: NextRequest) {
  return handleGetUsers(request);
}

export async function POST(request: NextRequest) {
  return handleCreateUser(request);
}
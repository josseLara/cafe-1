import { handleLogout } from '@/features/auth/api/logout';

export async function POST() {
  return handleLogout();
}
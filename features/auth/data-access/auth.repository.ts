import prisma from '@/lib/prisma';
import { RegisterInput } from '../schemas/auth.schema';

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export async function findUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    },
  });
}

export async function createUser(data: RegisterInput & { password: string }) {
  return prisma.user.create({
    data: {
      email: data.email,
      password: data.password,
      name: data.name || null,
    },
  });
}

export async function checkEmailExists(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  return !!user;
}
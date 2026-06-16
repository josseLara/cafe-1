import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { CreateUserInput, UpdateUserInput, UserFilters } from '../schemas/user.schema';
import bcrypt from 'bcryptjs';

// Select fields para no exponer la contraseña
const userSelectFields = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function findManyUsersWithPagination(filters: {
  search?: string;
  role?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  const page = filters.page || 1;
  const limit = filters.limit || 10;
  const skip = (page - 1) * limit;
  const sortBy = filters.sortBy || 'createdAt';
  const sortOrder = filters.sortOrder || 'desc';

  let where: Prisma.UserWhereInput = {};

  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { email: { contains: filters.search, mode: 'insensitive' } }
    ];
  }

  if (filters.role && filters.role !== 'all') {
    where.role = filters.role as any;
  }

  // Construir ordenamiento dinámico
  const orderBy: any = {};
  const validSortFields = ['name', 'email', 'role', 'createdAt'];
  if (validSortFields.includes(sortBy)) {
    orderBy[sortBy] = sortOrder;
  } else {
    orderBy.createdAt = 'desc';
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      select: userSelectFields
    }),
    prisma.user.count({ where })
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}


export async function findManyUsers(filters: UserFilters) {
  let where: Prisma.UserWhereInput = {};

  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { email: { contains: filters.search, mode: 'insensitive' } }
    ];
  }

  if (filters.role && filters.role !== 'all') {
    where.role = filters.role;
  }

  return prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: userSelectFields
  });
}

export async function findUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: userSelectFields
  });
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
    select: userSelectFields
  });
}

export async function findUserByEmailWithPassword(email: string) {
  return prisma.user.findUnique({
    where: { email }
  });
}

export async function checkEmailExists(email: string, excludeId?: string) {
  const where: Prisma.UserWhereUniqueInput = { email };
  
  if (excludeId) {
    const user = await prisma.user.findFirst({
      where: {
        email,
        NOT: { id: excludeId }
      }
    });
    return !!user;
  }
  
  const user = await prisma.user.findUnique({ where });
  return !!user;
}

export async function createUser(data: CreateUserInput & { password: string }) {
  const hashedPassword = await bcrypt.hash(data.password, 10);
  
  return prisma.user.create({
    data: {
      name: data.name || null,
      email: data.email,
      password: hashedPassword,
      role: data.role,
    },
    select: userSelectFields
  });
}

export async function updateUser(id: string, data: UpdateUserInput) {
  const updateData: Prisma.UserUpdateInput = {};
  
  if (data.name !== undefined) updateData.name = data.name;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.role !== undefined) updateData.role = data.role;
  if (data.password) {
    updateData.password = await bcrypt.hash(data.password, 10);
  }
  
  return prisma.user.update({
    where: { id },
    data: updateData,
    select: userSelectFields
  });
}

export async function deleteUser(id: string) {
  return prisma.user.delete({ where: { id } });
}

export async function countUsers() {
  return prisma.user.count();
}
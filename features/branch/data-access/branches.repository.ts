import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { CreateBranchInput, UpdateBranchInput, BranchFilters } from '../schemas/branch.schema';

export async function findManyBranchesWithPagination(filters: {
  isActive?: 'true' | 'false' | 'all';
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}) {
  const page = filters.page || 1;
  const limit = filters.limit || 10;
  const skip = (page - 1) * limit;
  const sortBy = filters.sortBy || 'order';
  const sortOrder = filters.sortOrder || 'asc';

  let where: Prisma.BranchWhereInput = {};

  if (filters.isActive === 'true') {
    where.isActive = true;
  } else if (filters.isActive === 'false') {
    where.isActive = false;
  }

  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { address: { contains: filters.search, mode: 'insensitive' } }
    ];
  }

  // Construir ordenamiento dinámico
  const orderBy: any = {};
  const validSortFields = ['name', 'address', 'phone', 'order', 'isActive', 'createdAt'];
  if (validSortFields.includes(sortBy)) {
    orderBy[sortBy] = sortOrder;
  } else {
    orderBy.order = 'asc';
  }

  const [branches, total] = await Promise.all([
    prisma.branch.findMany({
      where,
      skip,
      take: limit,
      orderBy,
    }),
    prisma.branch.count({ where })
  ]);

  return {
    branches,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function findManyBranches(filters: BranchFilters) {
  let where: Prisma.BranchWhereInput = {};

  if (filters.isActive === 'true') {
    where.isActive = true;
  } else if (filters.isActive === 'false') {
    where.isActive = false;
  }
  // Si es 'all', no aplicar filtro

  return prisma.branch.findMany({
    where,
    orderBy: { order: 'asc' }
  });
}

export async function findBranchById(id: string) {
  return prisma.branch.findUnique({
    where: { id }
  });
}

export async function createBranch(data: CreateBranchInput) {
  return prisma.branch.create({
    data: {
      name: data.name,
      address: data.address,
      phone: data.phone,
      hours: data.hours,
      lat: data.lat,
      lng: data.lng,
      features: data.features || [],
      order: data.order || 0,
      isActive: data.isActive !== undefined ? data.isActive : true,
    }
  });
}

export async function updateBranch(id: string, data: UpdateBranchInput) {
  const updateData: Prisma.BranchUpdateInput = {};
  
  if (data.name !== undefined) updateData.name = data.name;
  if (data.address !== undefined) updateData.address = data.address;
  if (data.phone !== undefined) updateData.phone = data.phone;
  if (data.hours !== undefined) updateData.hours = data.hours;
  if (data.lat !== undefined) updateData.lat = data.lat;
  if (data.lng !== undefined) updateData.lng = data.lng;
  if (data.features !== undefined) updateData.features = data.features;
  if (data.order !== undefined) updateData.order = data.order;
  if (data.isActive !== undefined) updateData.isActive = data.isActive;
  
  return prisma.branch.update({
    where: { id },
    data: updateData
  });
}

export async function deleteBranch(id: string) {
  return prisma.branch.delete({ where: { id } });
}

export async function reorderBranches(branches: Array<{ id: string; order: number }>) {
  const updates = [];
  for (const branch of branches) {
    const updated = await prisma.branch.update({
      where: { id: branch.id },
      data: { order: branch.order }
    });
    updates.push(updated);
  }
  return updates;
}
import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { CreateTableInput, UpdateTableInput } from '../schemas/table.schema';

export async function findManyTables() {
  return prisma.table.findMany({
    include: {
      orders: {
        include: {
          product: true
        }
      }
    },
    orderBy: { number: 'asc' }
  });
}

export async function findTableById(id: string) {
  return prisma.table.findUnique({
    where: { id },
    include: {
      orders: {
        include: {
          product: true
        }
      }
    }
  });
}

export async function findTableByNumber(number: number) {
  return prisma.table.findUnique({
    where: { number }
  });
}

export async function countTables() {
  return prisma.table.count();
}

export async function createTable(data: CreateTableInput) {
  return prisma.table.create({
    data: {
      ...data,
      status: 'AVAILABLE',
    }
  });
}

export async function createManyTables(tables: Array<{ number: number; name: string; area: string }>) {
  const createdTables = [];
  for (const table of tables) {
    const newTable = await prisma.table.create({
      data: {
        number: table.number,
        name: table.name,
        status: 'AVAILABLE',
        area: table.area,
      }
    });
    createdTables.push(newTable);
  }
  return createdTables;
}

export async function updateTable(id: string, data: UpdateTableInput) {
  const updateData: Prisma.TableUpdateInput = {};
  
  if (data.number !== undefined) updateData.number = data.number;
  if (data.name !== undefined) updateData.name = data.name;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.area !== undefined) updateData.area = data.area;
  if (data.customerName !== undefined) updateData.customerName = data.customerName;
  if (data.waiterName !== undefined) updateData.waiterName = data.waiterName;
  if (data.startTime !== undefined) updateData.startTime = data.startTime ? new Date(data.startTime) : null;
  
  return prisma.table.update({
    where: { id },
    data: updateData,
    include: {
      orders: {
        include: {
          product: true
        }
      }
    }
  });
}

export async function updateTableTotalAmount(id: string, totalAmount: number) {
  return prisma.table.update({
    where: { id },
    data: { totalAmount },
    include: {
      orders: {
        include: {
          product: true
        }
      }
    }
  });
}

export async function deleteTable(id: string) {
  return prisma.table.delete({ where: { id } });
}

export async function clearTableOrders(id: string) {
  return prisma.table.update({
    where: { id },
    data: {
      status: 'AVAILABLE',
      customerName: null,
      waiterName: null,
      startTime: null,
      totalAmount: 0,
      orders: {
        deleteMany: {}
      }
    },
    include: { orders: { include: { product: true } } }
  });
}
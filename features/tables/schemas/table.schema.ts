import { z } from 'zod';

// Schema para crear mesa
export const createTableSchema = z.object({
  number: z.number().int().positive('El número de mesa debe ser positivo'),
  name: z.string().min(1, 'El nombre es requerido'),
  area: z.enum(['main', 'bar', 'terrace', 'vip']).optional().default('main'),
});

// Schema para actualizar mesa
export const updateTableSchema = z.object({
  number: z.number().int().positive().optional(),
  name: z.string().min(1).optional(),
  status: z.enum(['AVAILABLE', 'OCCUPIED', 'RESERVED']).optional(),
  customerName: z.string().nullable().optional(),
  waiterName: z.string().nullable().optional(),
  startTime: z.string().datetime().nullable().optional(),
  area: z.enum(['main', 'bar', 'terrace', 'vip']).optional(),
});

// Schema para agregar pedido
export const addOrderSchema = z.object({
  action: z.literal('addOrder'),
  orders: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().int().min(1),
    notes: z.string().optional().nullable(),
  })).min(1, 'Debe agregar al menos un pedido'),
});

// Schema para eliminar pedido
export const removeOrderSchema = z.object({
  action: z.literal('removeOrder'),
  orderId: z.string().min(1, 'ID de pedido requerido'),
});

// Schema para cerrar mesa
export const closeTableSchema = z.object({
  action: z.literal('close'),
});

// Schema para inicializar mesas
export const initializeTablesSchema = z.object({
  tables: z.array(z.object({
    number: z.number().int().positive(),
    name: z.string(),
    area: z.string().optional(),
  })).optional().default([
    { number: 1, name: 'Mesa 1', area: 'main' },
    { number: 2, name: 'Mesa 2', area: 'main' },
    { number: 3, name: 'Mesa 3', area: 'main' },
    { number: 4, name: 'Mesa 4', area: 'main' },
    { number: 5, name: 'Mesa 5', area: 'main' },
    { number: 6, name: 'Mesa 6', area: 'main' },
    { number: 7, name: 'Mesa 7', area: 'main' },
    { number: 8, name: 'Mesa 8', area: 'main' },
    { number: 9, name: 'Mesa 9', area: 'main' },
    { number: 10, name: 'Mesa 10', area: 'main' },
    { number: 11, name: 'Barra 1', area: 'bar' },
    { number: 12, name: 'Barra 2', area: 'bar' },
    { number: 13, name: 'Barra 3', area: 'bar' },
    { number: 14, name: 'Barra 4', area: 'bar' },
  ]),
});

export type CreateTableInput = z.infer<typeof createTableSchema>;
export type UpdateTableInput = z.infer<typeof updateTableSchema>;
export type AddOrderInput = z.infer<typeof addOrderSchema>;
export type RemoveOrderInput = z.infer<typeof removeOrderSchema>;
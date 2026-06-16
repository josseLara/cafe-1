// features/menu/schemas/daily-menu.schema.ts
import { z } from 'zod';
import { MenuItemType } from '@prisma/client';

export const dailyMenuItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'El nombre del ítem es requerido'),
  description: z.string().optional().nullable(),
  price: z.union([z.string(), z.number()]).optional().nullable().transform((val) => 
    val === undefined || val === null ? null : (typeof val === 'string' ? parseFloat(val) : val)
  ),
  type: z.nativeEnum(MenuItemType).optional(),
  productId: z.string().optional().nullable(),
  order: z.number().optional().default(0),
  isAvailable: z.boolean().optional().default(true),
});

export const createDailyMenuSchema = z.object({
  name: z.string().min(1, 'El nombre del menú es requerido'),
  description: z.string().optional().nullable(),
  // Campos de disponibilidad (todos opcionales con valores por defecto)
  alwaysAvailable: z.boolean().optional().default(false),
  selectionMode: z.enum(['specific', 'weekly', 'dateRange']).optional().default('specific'),
  selectedWeekDays: z.array(z.number()).optional().default([]),
  selectedDates: z.array(z.string()).optional().default([]),
  dateRangeStart: z.string().optional().nullable(),
  dateRangeEnd: z.string().optional().nullable(),
  // Campos legacy (para compatibilidad, opcionales)
  date: z.string().optional().nullable(),
  dates: z.array(z.string()).optional().default([]),
  weekDays: z.array(z.number()).optional().default([]),
  // Campos del menú
  isActive: z.boolean().optional().default(true),
  fullMenuPrice: z.union([z.string(), z.number()]).transform((val) => 
    typeof val === 'string' ? parseFloat(val) : val
  ),
  halfMenuPrice: z.union([z.string(), z.number()]).optional().transform((val) => 
    typeof val === 'string' ? parseFloat(val) : (val || 0)
  ).default(0),
  // Items
  starters: z.array(dailyMenuItemSchema).optional().default([]),
  mains: z.array(dailyMenuItemSchema).optional().default([]),
  desserts: z.array(dailyMenuItemSchema).optional().default([]),
  drinks: z.array(dailyMenuItemSchema).optional().default([]),
  extras: z.array(dailyMenuItemSchema).optional().default([]),
});

export const updateDailyMenuSchema = createDailyMenuSchema.partial();

export const dailyMenuFiltersSchema = z.object({
  isActive: z.enum(['true', 'false', 'all']).optional().default('all'),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export type CreateDailyMenuInput = z.infer<typeof createDailyMenuSchema>;
export type UpdateDailyMenuInput = z.infer<typeof updateDailyMenuSchema>;
export type DailyMenuFilters = z.infer<typeof dailyMenuFiltersSchema>;
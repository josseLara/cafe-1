import { z } from 'zod';

// Schema para crear sucursal
export const createBranchSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  address: z.string().min(1, 'La dirección es requerida'),
  phone: z.string().min(1, 'El teléfono es requerido'),
  hours: z.string().min(1, 'El horario es requerido'),
  lat: z.union([z.string(), z.number()]).transform((val) => 
    typeof val === 'string' ? parseFloat(val) : val
  ),
  lng: z.union([z.string(), z.number()]).transform((val) => 
    typeof val === 'string' ? parseFloat(val) : val
  ),
  features: z.array(z.string()).optional().default([]),
  order: z.union([z.string(), z.number()]).optional().transform((val) => 
    typeof val === 'string' ? parseInt(val) : (val || 0)
  ).default(0),
  isActive: z.boolean().optional().default(true),
});

// Schema para actualizar sucursal
export const updateBranchSchema = createBranchSchema.partial();

// Schema para filtros de sucursales
export const branchFiltersSchema = z.object({
  isActive: z.enum(['true', 'false', 'all']).optional().default('true'),
});

export type CreateBranchInput = z.infer<typeof createBranchSchema>;
export type UpdateBranchInput = z.infer<typeof updateBranchSchema>;
export type BranchFilters = z.infer<typeof branchFiltersSchema>;
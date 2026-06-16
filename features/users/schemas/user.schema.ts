import { z } from 'zod';

// Schema para crear usuario
export const createUserSchema = z.object({
  name: z.string().optional().nullable(),
  email: z.string().email('Email inválido').min(1, 'El email es requerido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  role: z.enum(['USER', 'ADMIN']).optional().default('USER'),
});

// Schema para actualizar usuario
export const updateUserSchema = z.object({
  name: z.string().optional().nullable(),
  email: z.string().email('Email inválido').optional(),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres').optional(),
  role: z.enum(['USER', 'ADMIN']).optional(),
});

// Schema para filtros de usuarios
export const userFiltersSchema = z.object({
  search: z.string().optional(),
  role: z.enum(['USER', 'ADMIN', 'all']).optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UserFilters = z.infer<typeof userFiltersSchema>;
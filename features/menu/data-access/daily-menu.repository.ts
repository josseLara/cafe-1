import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { CreateDailyMenuInput, UpdateDailyMenuInput } from '../schemas/daily-menu.schema';


export async function findManyDailyMenus(
  filters: { isActive?: boolean; startDate?: string; endDate?: string },
  skip: number = 0,
  take: number = 10
) {
  let where: Prisma.DailyMenuWhereInput = {};

  if (filters.isActive !== undefined) {
    where.isActive = filters.isActive;
  }

  // Filtro por rango de fechas
  if (filters.startDate || filters.endDate) {
    where.OR = [
      {
        selectedDates: {
          hasSome: getDatesInRange(filters.startDate, filters.endDate)
        }
      },
      {
        AND: [
          { dateRangeStart: { lte: new Date(filters.endDate || filters.startDate || '') } },
          { dateRangeEnd: { gte: new Date(filters.startDate || filters.endDate || '') } }
        ]
      },
      { alwaysAvailable: true },
    ]
  }

  // Contar total para paginación
  const total = await prisma.dailyMenu.count({ where });

  // Obtener menús paginados
  const menus = await prisma.dailyMenu.findMany({
    where,
    include: {
      starters: true,
      mains: true,
      desserts: true,
      drinks: true,
      extras: true,
      discounts: true,
    },
    orderBy: { createdAt: 'desc' },
    skip,
    take,
  });

  return { menus, total };
}

// Helper para obtener fechas en un rango
function getDatesInRange(startDate?: string, endDate?: string): Date[] {
  const dates: Date[] = [];
  if (!startDate) return dates;

  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : new Date(startDate);

  const current = new Date(start);
  while (current <= end) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

export async function findDailyMenuById(id: string) {
  return prisma.dailyMenu.findUnique({
    where: { id },
    include: {
      starters: true,
      mains: true,
      desserts: true,
      drinks: true,
      extras: true,
      discounts: true,
    }
  });
}

export async function findDailyMenuByDate(date: Date) {
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);

  // Buscar menús que estén disponibles para esta fecha
  const menus = await prisma.dailyMenu.findMany({
    where: {
      isActive: true,
      OR: [
        // Siempre disponible
        { alwaysAvailable: true },
        // Fechas específicas
        { selectedDates: { has: targetDate } },
        // Rango de fechas
        {
          AND: [
            { dateRangeStart: { lte: targetDate } },
            { dateRangeEnd: { gte: targetDate } }
          ]
        },
        // Días de semana (se filtra después)
      ]
    },
    include: {
      starters: true,
      mains: true,
      desserts: true,
      drinks: true,
      extras: true,
      discounts: true,
    }
  });

  // Filtrar por día de semana si aplica
  const dayOfWeek = targetDate.getDay();
  const availableMenus = menus.filter(menu => {
    if (menu.selectedWeekDays.length > 0) {
      return menu.selectedWeekDays.includes(dayOfWeek);
    }
    return true;
  });

  // Retornar el primero (puedes definir una lógica de prioridad)
  return availableMenus[0] || null;
}

export async function findTodayMenu() {
  return findDailyMenuByDate(new Date());
}

export async function findWeeklyMenus(startDate: Date) {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(startDate);
  end.setDate(end.getDate() + 7);
  end.setHours(23, 59, 59, 999);

  const menus = await prisma.dailyMenu.findMany({
    where: {
      isActive: true,
      OR: [
        { alwaysAvailable: true },
        {
          selectedDates: {
            hasSome: getDatesInRange(
              start.toISOString().split('T')[0],
              end.toISOString().split('T')[0]
            )
          }
        },
        {
          AND: [
            { dateRangeStart: { lte: end } },
            { dateRangeEnd: { gte: start } }
          ]
        }
      ]
    },
    include: {
      starters: true,
      mains: true,
      desserts: true,
      drinks: true,
      extras: true,
      discounts: true,
    },
  });

  return menus;
}

export async function createDailyMenu(data: any) {
  const { starters, mains, desserts, drinks, extras, ...rest } = data;

  // Asegurar que selectedDates sean objetos Date
  const selectedDates = rest.selectedDates?.map((d: any) => {
    const date = new Date(d);
    date.setHours(0, 0, 0, 0);
    return date;
  }) || [];

  return prisma.dailyMenu.create({
    data: {
      name: rest.name,
      description: rest.description,
      isActive: rest.isActive !== undefined ? rest.isActive : true,
      fullMenuPrice: rest.fullMenuPrice,
      halfMenuPrice: rest.halfMenuPrice || 0,
      alwaysAvailable: rest.alwaysAvailable || false,
      selectionMode: rest.selectionMode || 'specific',
      selectedWeekDays: rest.selectedWeekDays || [],
      selectedDates: selectedDates,
      dateRangeStart: rest.dateRangeStart ? new Date(rest.dateRangeStart) : null,
      dateRangeEnd: rest.dateRangeEnd ? new Date(rest.dateRangeEnd) : null,
      starters: {
        create: starters?.map((item: any) => ({
          name: item.name,
          description: item.description || null,
          type: 'STARTER',
          order: item.order || 0,
          isAvailable: item.isAvailable !== undefined ? item.isAvailable : true
        })) || []
      },
      mains: {
        create: mains?.map((item: any) => ({
          name: item.name,
          description: item.description || null,
          type: 'MAIN',
          order: item.order || 0,
          isAvailable: item.isAvailable !== undefined ? item.isAvailable : true
        })) || []
      },
      desserts: {
        create: desserts?.map((item: any) => ({
          name: item.name,
          description: item.description || null,
          type: 'DESSERT',
          order: item.order || 0,
          isAvailable: item.isAvailable !== undefined ? item.isAvailable : true
        })) || []
      },
      drinks: {
        create: drinks?.map((item: any) => ({
          name: item.name,
          description: item.description || null,
          type: 'DRINK',
          order: item.order || 0,
          isAvailable: item.isAvailable !== undefined ? item.isAvailable : true
        })) || []
      },
      extras: {
        create: extras?.map((item: any) => ({
          name: item.name,
          description: item.description || null,
          type: 'EXTRA',
          order: item.order || 0,
          isAvailable: item.isAvailable !== undefined ? item.isAvailable : true
        })) || []
      }
    },
    include: {
      starters: true,
      mains: true,
      desserts: true,
      drinks: true,
      extras: true,
      discounts: true,
    }
  });
}

export async function updateDailyMenu(id: string, data: any) {
  const { starters, mains, desserts, drinks, extras, selectedDates, selectedWeekDays, ...rest } = data;

  const updateData: Prisma.DailyMenuUpdateInput = { ...rest };

  // Manejar selectedDates - convertir strings a Date objects
  if (selectedDates !== undefined) {
    if (selectedDates && selectedDates.length > 0) {
      updateData.selectedDates = selectedDates.map((d: any) => {
        const date = new Date(d);
        date.setHours(0, 0, 0, 0);
        return date;
      });
    } else {
      updateData.selectedDates = [];
    }
  }

  // Manejar selectedWeekDays
  if (selectedWeekDays !== undefined) {
    updateData.selectedWeekDays = selectedWeekDays || [];
  }

  // Manejar starters
  if (starters !== undefined) {
    if (starters && starters.length > 0) {
      updateData.starters = {
        deleteMany: {},
        create: starters.map((item: any) => ({
          name: item.name,
          description: item.description || null,
          type: 'STARTER',
          order: item.order || 0,
          isAvailable: item.isAvailable !== undefined ? item.isAvailable : true
        }))
      };
    } else {
      updateData.starters = { deleteMany: {} };
    }
  }

  // Manejar mains
  if (mains !== undefined) {
    if (mains && mains.length > 0) {
      updateData.mains = {
        deleteMany: {},
        create: mains.map((item: any) => ({
          name: item.name,
          description: item.description || null,
          type: 'MAIN',
          order: item.order || 0,
          isAvailable: item.isAvailable !== undefined ? item.isAvailable : true
        }))
      };
    } else {
      updateData.mains = { deleteMany: {} };
    }
  }

  // Manejar desserts
  if (desserts !== undefined) {
    if (desserts && desserts.length > 0) {
      updateData.desserts = {
        deleteMany: {},
        create: desserts.map((item: any) => ({
          name: item.name,
          description: item.description || null,
          type: 'DESSERT',
          order: item.order || 0,
          isAvailable: item.isAvailable !== undefined ? item.isAvailable : true
        }))
      };
    } else {
      updateData.desserts = { deleteMany: {} };
    }
  }

  // Manejar drinks
  if (drinks !== undefined) {
    if (drinks && drinks.length > 0) {
      updateData.drinks = {
        deleteMany: {},
        create: drinks.map((item: any) => ({
          name: item.name,
          description: item.description || null,
          type: 'DRINK',
          order: item.order || 0,
          isAvailable: item.isAvailable !== undefined ? item.isAvailable : true
        }))
      };
    } else {
      updateData.drinks = { deleteMany: {} };
    }
  }

  // Manejar extras
  if (extras !== undefined) {
    if (extras && extras.length > 0) {
      updateData.extras = {
        deleteMany: {},
        create: extras.map((item: any) => ({
          name: item.name,
          description: item.description || null,
          type: 'EXTRA',
          order: item.order || 0,
          isAvailable: item.isAvailable !== undefined ? item.isAvailable : true
        }))
      };
    } else {
      updateData.extras = { deleteMany: {} };
    }
  }

  return prisma.dailyMenu.update({
    where: { id },
    data: updateData,
    include: {
      starters: true,
      mains: true,
      desserts: true,
      drinks: true,
      extras: true,
      discounts: true,
    }
  });
}

export async function deleteDailyMenu(id: string) {
  return prisma.dailyMenu.delete({ where: { id } });
}

// Descuentos
export async function createMenuDiscount(data: any) {
  return prisma.menuDiscount.create({ data });
}

export async function findDiscountByCoupon(code: string) {
  return prisma.menuDiscount.findFirst({
    where: {
      couponCode: code,
      isActive: true,
      OR: [
        { validUntil: null },
        { validUntil: { gte: new Date() } }
      ]
    }
  });
}

// Programación semanal
export async function saveWeeklySchedule(data: any) {
  return prisma.weeklyMenuSchedule.create({
    data
  });
}

import { prisma } from '../prisma/client';

// Get inventory for all warehouses of a company
export async function getInventoryByCompany(companyId: number) {
  return prisma.inventory.findMany({
    where: {
      warehouse: {
        companyId
      }
    },
    include: {
      product: true,
      warehouse: true
    }
  });
}

// Check recent activity (last 7 days)
export async function hasRecentActivity(productId: number, warehouseId: number) {
  const log = await prisma.inventoryLog.findFirst({
    where: {
      productId,
      warehouseId,
      changeType : 'SALE',
      quantity: { lt: 0 },
      createdAt: {
        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      }
    }
  });

  return !!log;
}

// Get cheapest supplier
export async function getCheapestSupplier(productId: number) {
  const data = await prisma.supplierProduct.findFirst({
    where: { productId },
    orderBy: { price: 'asc' },
    include: { supplier: true }
  });

  return data?.supplier || null;
}

// Calculate daily usage (for stockout)
export async function getConsumption(productId: number, warehouseId: number) {
  const logs = await prisma.inventoryLog.findMany({
    where: {
      productId,
      warehouseId,
      quantity: { lt: 0 }
    },
    take: 7
  });

  return logs;
}
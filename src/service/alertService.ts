// src/services/alertService.ts

import {
  getInventoryByCompany,
  hasRecentActivity,
  getCheapestSupplier,
  getConsumption
} from '../repository/alertReposiotry';

export async function getLowStockAlerts(companyId: number) {
  const inventoryList = await getInventoryByCompany(companyId);

  const alerts = [];

  for (const item of inventoryList) {
    const { product, warehouse, quantity } = item;

    //  Dynamic threshold
    const threshold = product.product_type === 'BUNDLE' ? 5 : 10;

    if (quantity >= threshold) continue;

    //  Recent activity check
    const active = await hasRecentActivity(product.id, warehouse.id);
    // if (!active) continue;

    //  Supplier
    const supplier = await getCheapestSupplier(product.id);

    //  Days until stockout
    const logs = await getConsumption(product.id, warehouse.id);

    let days_until_stockout: number | null = null;

if (logs.length >= 1) {
  const totalUsed = logs.reduce((sum: number, l: { quantity: any; }) => {
    return sum + Math.abs(l.quantity || 0);
  }, 0);

  const dailyUsage = totalUsed / logs.length;

  if (dailyUsage > 0) {
    days_until_stockout = Math.floor(quantity / dailyUsage);
  } days_until_stockout ?? 0
} 
    

    alerts.push({
      product_id: product.id,
      product_name: product.name,
      sku: product.sku,
      warehouse_id: warehouse.id,
      warehouse_name: warehouse.name,
      current_stock: quantity,
      threshold,
      days_until_stockout,
      supplier: supplier
        ? {
            id: supplier.id,
            name: supplier.name,
            contact_email: supplier.contactEmail
          }
        : null
    });
  }

  return alerts;
}
# Inventory Management System

This project implements a **scalable inventory management system** that supports:

* Multiple companies
* Multiple warehouses
* Product inventory tracking
* Supplier integration
* Low-stock alerting system

---

#  Tech Stack

* Node.js (TypeScript)
* Express.js
* Prisma ORM
* PostgreSQL (Neon)

---

#  Core Features

* Inventory tracking per warehouse
* Supplier-product mapping
* Inventory change tracking (logs)
* Support for bundled products
* Intelligent **low-stock alerts**

---

# System Design Overview

```
Company → Warehouses → Inventory (Product + Quantity)
         ↓
   Inventory Logs (usage tracking)
         ↓
   Suppliers (for restocking)
```

---

#  API Endpoint

```
GET /api/v1/companies/{company_id}/alerts/low-stock
```

---

#  Sample Response

```json
{
  "alerts": [
    {
      "product_id": 1,
      "product_name": "iPhone 15",
      "sku": "IPH-15",
      "warehouse_id": 1,
      "warehouse_name": "Main Warehouse",
      "current_stock": 5,
      "threshold": 10,
      "days_until_stockout": 2,
      "supplier": {
        "id": 1,
        "name": "Supplier A",
        "contact_email": "supplier@test.com"
      }
    }
  ],
  "total_alerts": 1
}
```

---

#  Key Assumptions

## 1. SKU Uniqueness

* SKU is **globally unique**
* Prevents duplicate product entries

---

## 2. Product Ownership

* Products are created by the **company**
* Suppliers only provide products

---

## 3. Inventory Scope

* Inventory represents **company-owned stock**
* Supplier stock is external and not tracked

---

## 4. Multi-Warehouse Support

* A company can have multiple warehouses
* Inventory is tracked at the **warehouse level**

---

## 5. No Negative Inventory

* Inventory is always **≥ 0**
* Prevents inconsistent stock states

---

#  Low Stock Alert Logic

## 1. Dynamic Threshold

> Low stock threshold varies by product type

```ts
const threshold = product.product_type === 'BUNDLE' ? 5 : 10;
```

### Explanation:

| Product Type | Threshold |
| ------------ | --------- |
| SIMPLE       | 10        |
| BUNDLE       | 5         |

### Why?

* SIMPLE → high demand → higher threshold
* BUNDLE → lower demand → lower threshold

---

## 2. Low Stock Condition

```ts
if (quantity < threshold)
```

---

## 3. Recent Activity Filter

* Only consider products with activity in last **7 days**
* Only include **SALE (negative quantity)** logs

### Why?

* Avoid alerts for inactive products
* Focus on actively used inventory

---

## 4. Supplier Selection

* Select **cheapest supplier**

```ts
orderBy: { price: 'asc' }
```

---

## 5. Days Until Stockout

### Formula:

```
days_until_stockout = current_stock / daily_usage
```

### Handling:

```ts
days_until_stockout = calculated_value ?? 0;
```

 `0` = immediate restock needed

---

#  Edge Cases Handled

* No supplier → returns `null`
* No recent activity → no alert
* Multiple warehouses → handled
* No consumption data → fallback applied
* Duplicate inventory prevented via unique constraint

---

#  Architecture

```
Controller → Service → Repository → Database
```

### Responsibilities:

* **Controller** → request/response handling
* **Service** → business logic
* **Repository** → database access

---

# ⚙️ Setup Instructions

## 1. Install dependencies

```bash
npm install
```

---

## 2. Setup environment

Create `.env`:

```env
DATABASE_URL="your_database_url"
```

---

## 3. Run migrations

```bash
npx prisma migrate dev
```

---

## 4. Start server

```bash
npm run dev
```

---

# 🧪 Testing

```
http://localhost:3000/api/v1/companies/1/alerts/low-stock
```

---

#  Design Decisions

## Inventory Modeling

* Separate `Inventory` table
* Enables multi-warehouse tracking

---

## Supplier Design

* Supplier linked to product
* Keeps procurement logic clean

---

## Bundle Handling

* Bundles modeled as product composition
* Stock computed dynamically

---

#  Future Improvements

* Dynamic threshold per product
* Better stock prediction
* Query optimization (reduce DB calls)
* Caching layer

---

#  Final Summary

This system provides a **clean, scalable, and practical solution** for inventory management, supporting multi-warehouse operations, supplier integration, and intelligent low-stock alerts based on real-world business constraints.

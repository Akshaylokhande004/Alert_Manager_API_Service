// src/controllers/alertController.ts

import { Request, Response } from 'express';
import { getLowStockAlerts } from '../service/alertService';

export const getLowStockAlertsController = async (req: Request, res: Response) => {
  try {
    const companyId = Number(req.params.company_id);

    if (isNaN(companyId)) {
      return res.status(400).json({ error: 'Invalid company_id' });
    }

    const alerts = await getLowStockAlerts(companyId);

    return res.json({
      alerts,
      total_alerts: alerts.length
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
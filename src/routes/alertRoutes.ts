import { Router } from 'express';
import { getLowStockAlertsController } from '../controller/alertController';

const router = Router();

router.get(
  '/companies/:company_id/alerts/low-stock',
  getLowStockAlertsController
);

export default router;
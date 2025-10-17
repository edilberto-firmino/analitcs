import { Router } from 'express';
import { MonitoringController } from '../controllers/MonitoringController';

const router = Router();
const monitoringController = new MonitoringController();

// Rotas de monitoramento
router.get('/metrics', (req, res) => {
  monitoringController.getMetrics(req, res);
});

router.get('/transactions', (req, res) => {
  monitoringController.getTransactionMetrics(req, res);
});

router.get('/performance', (req, res) => {
  monitoringController.getPerformanceMetrics(req, res);
});

router.get('/health', (req, res) => {
  monitoringController.getHealthCheck(req, res);
});

router.get('/report', (req, res) => {
  monitoringController.getReport(req, res);
});

export default router;
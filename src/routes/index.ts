import { Router } from 'express';
import paymentRoutes from './paymentRoutes';
import customerRoutes from './customerRoutes';
import webhookRoutes from './webhookRoutes';
import monitoringRoutes from './monitoringRoutes';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Payment Gateway API está funcionando',
    timestamp: new Date(),
    version: '1.0.0'
  });
});

// Rotas da API
router.use('/payments', paymentRoutes);
router.use('/customers', customerRoutes);
router.use('/webhooks', webhookRoutes);
router.use('/monitoring', monitoringRoutes);

// Rota raiz
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Bem-vindo ao Payment Gateway API',
    timestamp: new Date(),
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      payments: '/api/payments',
      customers: '/api/customers',
      webhooks: '/api/webhooks',
      monitoring: '/api/monitoring'
    }
  });
});

export default router;
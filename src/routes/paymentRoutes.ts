import { Router } from 'express';
import { PaymentController } from '../controllers/PaymentController';
import { rateLimiter, paymentRateLimiter } from '../middleware/rateLimiter';

const router = Router();
const paymentController = new PaymentController();

// Aplicar rate limiting geral
router.use(rateLimiter);

// Rotas de pagamento
router.post('/process', paymentRateLimiter, (req, res) => {
  paymentController.processPayment(req, res);
});

router.get('/methods', (req, res) => {
  paymentController.getPaymentMethods(req, res);
});

router.get('/transaction/:transactionId', (req, res) => {
  paymentController.getTransaction(req, res);
});

router.get('/customer/:customerId/transactions', (req, res) => {
  paymentController.getCustomerTransactions(req, res);
});

router.post('/refund/:transactionId', paymentRateLimiter, (req, res) => {
  paymentController.refundTransaction(req, res);
});

export default router;
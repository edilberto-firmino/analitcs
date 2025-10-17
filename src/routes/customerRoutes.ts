import { Router } from 'express';
import { CustomerController } from '../controllers/CustomerController';
import { rateLimiter } from '../middleware/rateLimiter';

const router = Router();
const customerController = new CustomerController();

// Aplicar rate limiting
router.use(rateLimiter);

// Rotas de cliente
router.post('/', (req, res) => {
  customerController.createCustomer(req, res);
});

router.get('/search', (req, res) => {
  customerController.searchCustomers(req, res);
});

router.get('/:customerId', (req, res) => {
  customerController.getCustomer(req, res);
});

router.put('/:customerId', (req, res) => {
  customerController.updateCustomer(req, res);
});

router.delete('/:customerId', (req, res) => {
  customerController.deleteCustomer(req, res);
});

router.get('/', (req, res) => {
  customerController.listCustomers(req, res);
});

export default router;
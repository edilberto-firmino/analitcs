import { Router } from 'express';
import { WebhookController } from '../controllers/WebhookController';

const router = Router();
const webhookController = new WebhookController();

// Rota para receber webhooks externos
router.post('/receive', (req, res) => {
  webhookController.receiveWebhook(req, res);
});

// Rotas administrativas para webhooks
router.post('/process/:eventId', (req, res) => {
  webhookController.processWebhook(req, res);
});

router.post('/process-pending', (req, res) => {
  webhookController.processPendingWebhooks(req, res);
});

router.get('/events', (req, res) => {
  webhookController.getWebhookEvents(req, res);
});

export default router;
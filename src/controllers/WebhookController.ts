import { Request, Response } from 'express';
import { WebhookService } from '../services/WebhookService';
import { ApiResponse } from '../types';

export class WebhookController {
  private webhookService: WebhookService;

  constructor() {
    this.webhookService = new WebhookService();
  }

  async receiveWebhook(req: Request, res: Response): Promise<void> {
    try {
      const signature = req.headers['x-webhook-signature'] as string;
      const payload = JSON.stringify(req.body);

      if (!signature) {
        res.status(400).json({
          success: false,
          message: 'Assinatura do webhook é obrigatória',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      // Verificar assinatura
      if (!this.webhookService.verifyWebhookSignature(payload, signature)) {
        res.status(401).json({
          success: false,
          message: 'Assinatura do webhook inválida',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      // Criar evento de webhook
      await this.webhookService.createWebhookEvent(
        req.body.type || 'unknown',
        req.body.data || req.body,
        signature
      );

      res.status(200).json({
        success: true,
        message: 'Webhook recebido com sucesso',
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao processar webhook:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async processWebhook(req: Request, res: Response): Promise<void> {
    try {
      const { eventId } = req.params;

      if (!eventId) {
        res.status(400).json({
          success: false,
          message: 'ID do evento é obrigatório',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      const success = await this.webhookService.processWebhookEvent(eventId);

      if (success) {
        res.json({
          success: true,
          message: 'Webhook processado com sucesso',
          timestamp: new Date()
        } as ApiResponse);
      } else {
        res.status(400).json({
          success: false,
          message: 'Falha ao processar webhook',
          timestamp: new Date()
        } as ApiResponse);
      }

    } catch (error) {
      console.error('Erro ao processar webhook:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async processPendingWebhooks(req: Request, res: Response): Promise<void> {
    try {
      await this.webhookService.processPendingWebhooks();

      res.json({
        success: true,
        message: 'Webhooks pendentes processados',
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao processar webhooks pendentes:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async getWebhookEvents(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const processed = req.query.processed === 'true' ? true : 
                       req.query.processed === 'false' ? false : undefined;

      const result = await this.webhookService.getWebhookEvents(page, limit, processed);

      res.json({
        success: true,
        data: result,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao buscar eventos de webhook:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }
}
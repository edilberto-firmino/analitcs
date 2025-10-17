import { WebhookEvent } from '../models/WebhookEvent';
import { Transaction } from '../models/Transaction';
import { config } from '../config/config';
import crypto from 'crypto';

export class WebhookService {
  async createWebhookEvent(
    type: string, 
    data: any, 
    signature: string
  ): Promise<void> {
    try {
      const webhookEvent = new WebhookEvent({
        id: `webhook_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type,
        data,
        timestamp: new Date(),
        signature,
        processed: false,
        attempts: 0
      });

      await webhookEvent.save();
      console.log(`Webhook event criado: ${webhookEvent.id}`);
    } catch (error) {
      console.error('Erro ao criar webhook event:', error);
      throw error;
    }
  }

  async processWebhookEvent(eventId: string): Promise<boolean> {
    try {
      const event = await WebhookEvent.findById(eventId);
      
      if (!event) {
        console.error(`Webhook event não encontrado: ${eventId}`);
        return false;
      }

      if (event.processed) {
        console.log(`Webhook event já processado: ${eventId}`);
        return true;
      }

      // Incrementar tentativas
      event.attempts += 1;
      event.lastAttemptAt = new Date();

      try {
        // Processar evento baseado no tipo
        await this.handleWebhookEvent(event);
        
        event.processed = true;
        event.errorMessage = undefined;
        
        console.log(`Webhook event processado com sucesso: ${eventId}`);
      } catch (error) {
        event.errorMessage = error.message;
        console.error(`Erro ao processar webhook event ${eventId}:`, error);
      }

      await event.save();
      return event.processed;

    } catch (error) {
      console.error('Erro ao processar webhook event:', error);
      return false;
    }
  }

  async processPendingWebhooks(): Promise<void> {
    try {
      const pendingEvents = await WebhookEvent.find({
        processed: false,
        attempts: { $lt: 5 }
      }).limit(10);

      console.log(`Processando ${pendingEvents.length} webhooks pendentes`);

      for (const event of pendingEvents) {
        await this.processWebhookEvent(event._id.toString());
      }
    } catch (error) {
      console.error('Erro ao processar webhooks pendentes:', error);
    }
  }

  private async handleWebhookEvent(event: any): Promise<void> {
    switch (event.type) {
      case 'payment.approved':
        await this.handlePaymentApproved(event.data);
        break;
      case 'payment.declined':
        await this.handlePaymentDeclined(event.data);
        break;
      case 'payment.refunded':
        await this.handlePaymentRefunded(event.data);
        break;
      case 'transaction.updated':
        await this.handleTransactionUpdated(event.data);
        break;
      default:
        console.log(`Tipo de webhook não suportado: ${event.type}`);
    }
  }

  private async handlePaymentApproved(data: any): Promise<void> {
    try {
      const transaction = await Transaction.findOne({ 
        transactionId: data.transactionId 
      });

      if (transaction && transaction.status !== 'approved') {
        transaction.status = 'approved';
        transaction.processedAt = new Date();
        await transaction.save();

        console.log(`Transação aprovada: ${data.transactionId}`);
        
        // Aqui você pode adicionar lógica adicional como:
        // - Enviar email de confirmação
        // - Atualizar estoque
        // - Notificar outros sistemas
      }
    } catch (error) {
      console.error('Erro ao processar pagamento aprovado:', error);
      throw error;
    }
  }

  private async handlePaymentDeclined(data: any): Promise<void> {
    try {
      const transaction = await Transaction.findOne({ 
        transactionId: data.transactionId 
      });

      if (transaction && transaction.status !== 'declined') {
        transaction.status = 'declined';
        transaction.failureReason = data.reason || 'Pagamento recusado';
        transaction.processedAt = new Date();
        await transaction.save();

        console.log(`Transação recusada: ${data.transactionId}`);
      }
    } catch (error) {
      console.error('Erro ao processar pagamento recusado:', error);
      throw error;
    }
  }

  private async handlePaymentRefunded(data: any): Promise<void> {
    try {
      const transaction = await Transaction.findOne({ 
        transactionId: data.transactionId 
      });

      if (transaction && transaction.status !== 'refunded') {
        transaction.status = 'refunded';
        transaction.processedAt = new Date();
        await transaction.save();

        console.log(`Transação estornada: ${data.transactionId}`);
      }
    } catch (error) {
      console.error('Erro ao processar estorno:', error);
      throw error;
    }
  }

  private async handleTransactionUpdated(data: any): Promise<void> {
    try {
      const transaction = await Transaction.findOne({ 
        transactionId: data.transactionId 
      });

      if (transaction) {
        // Atualizar campos específicos baseado nos dados recebidos
        if (data.status) transaction.status = data.status;
        if (data.providerTransactionId) transaction.providerTransactionId = data.providerTransactionId;
        if (data.failureReason) transaction.failureReason = data.failureReason;
        
        transaction.updatedAt = new Date();
        await transaction.save();

        console.log(`Transação atualizada: ${data.transactionId}`);
      }
    } catch (error) {
      console.error('Erro ao atualizar transação:', error);
      throw error;
    }
  }

  verifyWebhookSignature(payload: string, signature: string): boolean {
    try {
      const expectedSignature = crypto
        .createHmac('sha256', config.webhookSecret)
        .update(payload)
        .digest('hex');

      return crypto.timingSafeEqual(
        Buffer.from(signature, 'hex'),
        Buffer.from(expectedSignature, 'hex')
      );
    } catch (error) {
      console.error('Erro ao verificar assinatura do webhook:', error);
      return false;
    }
  }

  async getWebhookEvents(
    page = 1, 
    limit = 10, 
    processed?: boolean
  ): Promise<any> {
    const skip = (page - 1) * limit;
    const filter: any = {};
    
    if (processed !== undefined) {
      filter.processed = processed;
    }

    const events = await WebhookEvent.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await WebhookEvent.countDocuments(filter);

    return {
      data: events,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
}
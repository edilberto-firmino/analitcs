import { Transaction } from '../models/Transaction';
import { Customer } from '../models/Customer';
import { PaymentRequest, PaymentResponse, Transaction as ITransaction } from '../types';
import { StripeService } from './providers/StripeService';
import { PayPalService } from './providers/PayPalService';
import { PagSeguroService } from './providers/PagSeguroService';
import { config } from '../config/config';

export class PaymentService {
  private stripeService: StripeService;
  private paypalService: PayPalService;
  private pagseguroService: PagSeguroService;

  constructor() {
    this.stripeService = new StripeService();
    this.paypalService = new PayPalService();
    this.pagseguroService = new PagSeguroService();
  }

  async processPayment(paymentRequest: PaymentRequest): Promise<PaymentResponse> {
    try {
      // Validar se o cliente existe
      const customer = await Customer.findById(paymentRequest.customerId);
      if (!customer) {
        return {
          success: false,
          message: 'Cliente não encontrado'
        };
      }

      // Validar valor
      if (paymentRequest.amount < config.validation.minAmount || 
          paymentRequest.amount > config.validation.maxAmount) {
        return {
          success: false,
          message: `Valor deve estar entre R$ ${config.validation.minAmount} e R$ ${config.validation.maxAmount}`
        };
      }

      // Criar transação no banco
      const transaction = new Transaction({
        customerId: paymentRequest.customerId,
        amount: paymentRequest.amount,
        currency: paymentRequest.currency,
        paymentMethod: paymentRequest.paymentMethod,
        description: paymentRequest.description,
        metadata: paymentRequest.metadata,
        status: 'pending'
      });

      await transaction.save();

      // Determinar provedor baseado no método de pagamento
      const provider = this.determineProvider(paymentRequest.paymentMethod.type);
      transaction.provider = provider;

      // Processar pagamento com o provedor
      let providerResponse: PaymentResponse;

      switch (provider) {
        case 'stripe':
          providerResponse = await this.stripeService.processPayment(transaction);
          break;
        case 'paypal':
          providerResponse = await this.paypalService.processPayment(transaction);
          break;
        case 'pagseguro':
          providerResponse = await this.pagseguroService.processPayment(transaction);
          break;
        default:
          throw new Error('Provedor de pagamento não suportado');
      }

      // Atualizar transação com resposta do provedor
      transaction.status = providerResponse.success ? 'approved' : 'declined';
      transaction.providerTransactionId = providerResponse.transactionId;
      transaction.failureReason = providerResponse.message;
      transaction.processedAt = new Date();

      await transaction.save();

      return {
        success: providerResponse.success,
        transactionId: transaction.transactionId,
        status: transaction.status,
        message: providerResponse.message,
        providerResponse: providerResponse.providerResponse,
        redirectUrl: providerResponse.redirectUrl
      };

    } catch (error) {
      console.error('Erro ao processar pagamento:', error);
      return {
        success: false,
        message: 'Erro interno do servidor'
      };
    }
  }

  async getTransaction(transactionId: string): Promise<ITransaction | null> {
    return await Transaction.findOne({ transactionId });
  }

  async getCustomerTransactions(customerId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    
    const transactions = await Transaction.find({ customerId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Transaction.countDocuments({ customerId });

    return {
      data: transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async refundTransaction(transactionId: string, amount?: number): Promise<PaymentResponse> {
    try {
      const transaction = await Transaction.findOne({ transactionId });
      
      if (!transaction) {
        return {
          success: false,
          message: 'Transação não encontrada'
        };
      }

      if (transaction.status !== 'approved') {
        return {
          success: false,
          message: 'Apenas transações aprovadas podem ser estornadas'
        };
      }

      const refundAmount = amount || transaction.amount;

      // Processar estorno com o provedor
      let providerResponse: PaymentResponse;

      switch (transaction.provider) {
        case 'stripe':
          providerResponse = await this.stripeService.refundPayment(transaction, refundAmount);
          break;
        case 'paypal':
          providerResponse = await this.paypalService.refundPayment(transaction, refundAmount);
          break;
        case 'pagseguro':
          providerResponse = await this.pagseguroService.refundPayment(transaction, refundAmount);
          break;
        default:
          throw new Error('Provedor de pagamento não suportado');
      }

      // Atualizar status da transação
      if (providerResponse.success) {
        transaction.status = 'refunded';
        transaction.processedAt = new Date();
        await transaction.save();
      }

      return providerResponse;

    } catch (error) {
      console.error('Erro ao estornar pagamento:', error);
      return {
        success: false,
        message: 'Erro interno do servidor'
      };
    }
  }

  private determineProvider(paymentType: string): 'stripe' | 'paypal' | 'pagseguro' | 'internal' {
    switch (paymentType) {
      case 'credit_card':
      case 'debit_card':
        return 'stripe';
      case 'paypal':
        return 'paypal';
      case 'pix':
      case 'boleto':
        return 'pagseguro';
      default:
        return 'internal';
    }
  }
}
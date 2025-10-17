import { Request, Response } from 'express';
import { PaymentService } from '../services/PaymentService';
import { CustomerService } from '../services/CustomerService';
import { PaymentRequest, ApiResponse } from '../types';
import { validationSchemas } from '../middleware/validation';

export class PaymentController {
  private paymentService: PaymentService;
  private customerService: CustomerService;

  constructor() {
    this.paymentService = new PaymentService();
    this.customerService = new CustomerService();
  }

  async processPayment(req: Request, res: Response): Promise<void> {
    try {
      // Validar dados de entrada
      const { error, value } = validationSchemas.paymentRequest.validate(req.body);
      if (error) {
        res.status(400).json({
          success: false,
          message: 'Dados inválidos',
          error: error.details[0].message,
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      const paymentRequest: PaymentRequest = value;
      const result = await this.paymentService.processPayment(paymentRequest);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json({
        success: result.success,
        data: result,
        message: result.message,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro no processamento de pagamento:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async getTransaction(req: Request, res: Response): Promise<void> {
    try {
      const { transactionId } = req.params;

      if (!transactionId) {
        res.status(400).json({
          success: false,
          message: 'ID da transação é obrigatório',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      const transaction = await this.paymentService.getTransaction(transactionId);

      if (!transaction) {
        res.status(404).json({
          success: false,
          message: 'Transação não encontrada',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      res.json({
        success: true,
        data: transaction,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao buscar transação:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async getCustomerTransactions(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      if (!customerId) {
        res.status(400).json({
          success: false,
          message: 'ID do cliente é obrigatório',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      const result = await this.paymentService.getCustomerTransactions(customerId, page, limit);

      res.json({
        success: true,
        data: result,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao buscar transações do cliente:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async refundTransaction(req: Request, res: Response): Promise<void> {
    try {
      const { transactionId } = req.params;
      const { amount } = req.body;

      if (!transactionId) {
        res.status(400).json({
          success: false,
          message: 'ID da transação é obrigatório',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      const result = await this.paymentService.refundTransaction(transactionId, amount);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json({
        success: result.success,
        data: result,
        message: result.message,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao estornar transação:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async getPaymentMethods(req: Request, res: Response): Promise<void> {
    try {
      const paymentMethods = [
        {
          type: 'credit_card',
          name: 'Cartão de Crédito',
          description: 'Visa, Mastercard, American Express',
          supported: true
        },
        {
          type: 'debit_card',
          name: 'Cartão de Débito',
          description: 'Visa, Mastercard',
          supported: true
        },
        {
          type: 'pix',
          name: 'PIX',
          description: 'Transferência instantânea',
          supported: true
        },
        {
          type: 'boleto',
          name: 'Boleto Bancário',
          description: 'Pagamento em até 3 dias úteis',
          supported: true
        },
        {
          type: 'paypal',
          name: 'PayPal',
          description: 'Pagamento via PayPal',
          supported: true
        }
      ];

      res.json({
        success: true,
        data: paymentMethods,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao buscar métodos de pagamento:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }
}
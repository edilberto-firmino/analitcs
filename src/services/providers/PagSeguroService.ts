import { Transaction } from '../../models/Transaction';
import { PaymentResponse } from '../../types';
import { config } from '../../config/config';

export class PagSeguroService {
  private email: string;
  private token: string;
  private sandbox: boolean;

  constructor() {
    this.email = config.pagseguro.email;
    this.token = config.pagseguro.token;
    this.sandbox = config.pagseguro.sandbox;
  }

  async processPayment(transaction: any): Promise<PaymentResponse> {
    try {
      console.log(`Processando pagamento via PagSeguro: ${transaction.amount} ${transaction.currency}`);
      
      // Simular delay da API
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simular resposta baseada no método de pagamento
      const isApproved = this.simulateApproval(transaction.paymentMethod.type, transaction.amount);
      
      if (isApproved) {
        let redirectUrl = null;
        
        // Para PIX e boleto, gerar URL de redirecionamento
        if (transaction.paymentMethod.type === 'pix') {
          redirectUrl = `https://pagseguro.com.br/pix/qr/${Math.random().toString(36).substr(2, 20)}`;
        } else if (transaction.paymentMethod.type === 'boleto') {
          redirectUrl = `https://pagseguro.com.br/boleto/${Math.random().toString(36).substr(2, 20)}`;
        }

        return {
          success: true,
          transactionId: `pagseguro_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          status: 'approved',
          message: 'Pagamento aprovado via PagSeguro',
          redirectUrl,
          providerResponse: {
            code: `PAGSEGURO_${Math.random().toString(36).substr(2, 20).toUpperCase()}`,
            status: 'PAGO',
            amount: transaction.amount,
            currency: transaction.currency,
            paymentMethod: transaction.paymentMethod.type
          }
        };
      } else {
        return {
          success: false,
          message: 'Pagamento recusado pelo PagSeguro',
          providerResponse: {
            error: {
              code: 'PAYMENT_DENIED',
              message: 'Pagamento foi negado pelo PagSeguro.'
            }
          }
        };
      }
    } catch (error) {
      console.error('Erro no PagSeguro Service:', error);
      return {
        success: false,
        message: 'Erro ao processar pagamento via PagSeguro'
      };
    }
  }

  async refundPayment(transaction: any, amount: number): Promise<PaymentResponse> {
    try {
      console.log(`Processando estorno via PagSeguro: ${amount} ${transaction.currency}`);
      
      // Simular delay da API
      await new Promise(resolve => setTimeout(resolve, 1200));

      return {
        success: true,
        transactionId: `refund_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        status: 'refunded',
        message: 'Estorno processado via PagSeguro',
        providerResponse: {
          code: `REFUND_${Math.random().toString(36).substr(2, 20).toUpperCase()}`,
          status: 'ESTORNADO',
          amount: amount,
          currency: transaction.currency
        }
      };
    } catch (error) {
      console.error('Erro no estorno PagSeguro:', error);
      return {
        success: false,
        message: 'Erro ao processar estorno via PagSeguro'
      };
    }
  }

  private simulateApproval(paymentType: string, amount: number): boolean {
    // Simulação baseada no tipo de pagamento
    let baseApprovalRate = 0.9; // 90% base

    switch (paymentType) {
      case 'pix':
        baseApprovalRate = 0.95; // PIX tem maior taxa de aprovação
        break;
      case 'boleto':
        baseApprovalRate = 0.98; // Boleto sempre aprovado (pode ser pago depois)
        break;
      case 'credit_card':
        baseApprovalRate = 0.85; // Cartão de crédito
        break;
      case 'debit_card':
        baseApprovalRate = 0.90; // Cartão de débito
        break;
    }

    // Ajustar baseado no valor
    if (amount > 20000) baseApprovalRate *= 0.6; // Reduzir para valores altos
    if (amount > 5000) baseApprovalRate *= 0.8; // Reduzir para valores médios

    return Math.random() < baseApprovalRate;
  }
}
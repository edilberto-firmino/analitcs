import { PaymentService } from '../services/PaymentService';
import { Customer } from '../models/Customer';
import { Transaction } from '../models/Transaction';

// Mock dos modelos
jest.mock('../models/Customer');
jest.mock('../models/Transaction');

describe('PaymentService', () => {
  let paymentService: PaymentService;
  let mockCustomer: any;
  let mockTransaction: any;

  beforeEach(() => {
    paymentService = new PaymentService();
    
    mockCustomer = {
      _id: '507f1f77bcf86cd799439012',
      name: 'João Silva',
      email: 'joao@exemplo.com',
      document: '12345678901'
    };

    mockTransaction = {
      _id: '507f1f77bcf86cd799439011',
      transactionId: 'TXN_123456789',
      customerId: '507f1f77bcf86cd799439012',
      amount: 100.50,
      currency: 'BRL',
      status: 'approved',
      save: jest.fn().mockResolvedValue(true)
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('processPayment', () => {
    it('deve processar pagamento com sucesso', async () => {
      // Arrange
      (Customer.findById as jest.Mock).mockResolvedValue(mockCustomer);
      (Transaction as any).mockImplementation(() => mockTransaction);

      const paymentRequest = {
        customerId: '507f1f77bcf86cd799439012',
        amount: 100.50,
        currency: 'BRL',
        paymentMethod: {
          type: 'credit_card',
          details: {
            cardNumber: '4111111111111111',
            cardHolder: 'João Silva',
            expiryMonth: '12',
            expiryYear: '2025',
            cvv: '123'
          }
        },
        description: 'Pagamento de teste'
      };

      // Act
      const result = await paymentService.processPayment(paymentRequest);

      // Assert
      expect(result.success).toBe(true);
      expect(result.transactionId).toBeDefined();
      expect(mockTransaction.save).toHaveBeenCalled();
    });

    it('deve retornar erro quando cliente não existe', async () => {
      // Arrange
      (Customer.findById as jest.Mock).mockResolvedValue(null);

      const paymentRequest = {
        customerId: 'invalid-id',
        amount: 100.50,
        currency: 'BRL',
        paymentMethod: {
          type: 'credit_card',
          details: {}
        }
      };

      // Act
      const result = await paymentService.processPayment(paymentRequest);

      // Assert
      expect(result.success).toBe(false);
      expect(result.message).toBe('Cliente não encontrado');
    });

    it('deve retornar erro quando valor é inválido', async () => {
      // Arrange
      (Customer.findById as jest.Mock).mockResolvedValue(mockCustomer);

      const paymentRequest = {
        customerId: '507f1f77bcf86cd799439012',
        amount: 0, // Valor inválido
        currency: 'BRL',
        paymentMethod: {
          type: 'credit_card',
          details: {}
        }
      };

      // Act
      const result = await paymentService.processPayment(paymentRequest);

      // Assert
      expect(result.success).toBe(false);
      expect(result.message).toContain('Valor deve estar entre');
    });
  });

  describe('getTransaction', () => {
    it('deve retornar transação quando encontrada', async () => {
      // Arrange
      (Transaction.findOne as jest.Mock).mockResolvedValue(mockTransaction);

      // Act
      const result = await paymentService.getTransaction('TXN_123456789');

      // Assert
      expect(result).toEqual(mockTransaction);
      expect(Transaction.findOne).toHaveBeenCalledWith({ transactionId: 'TXN_123456789' });
    });

    it('deve retornar null quando transação não encontrada', async () => {
      // Arrange
      (Transaction.findOne as jest.Mock).mockResolvedValue(null);

      // Act
      const result = await paymentService.getTransaction('TXN_INVALID');

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('refundTransaction', () => {
    it('deve estornar transação com sucesso', async () => {
      // Arrange
      const approvedTransaction = {
        ...mockTransaction,
        status: 'approved',
        amount: 100.50
      };
      
      (Transaction.findOne as jest.Mock).mockResolvedValue(approvedTransaction);

      // Act
      const result = await paymentService.refundTransaction('TXN_123456789', 50.25);

      // Assert
      expect(result.success).toBe(true);
      expect(result.status).toBe('refunded');
    });

    it('deve retornar erro quando transação não existe', async () => {
      // Arrange
      (Transaction.findOne as jest.Mock).mockResolvedValue(null);

      // Act
      const result = await paymentService.refundTransaction('TXN_INVALID');

      // Assert
      expect(result.success).toBe(false);
      expect(result.message).toBe('Transação não encontrada');
    });

    it('deve retornar erro quando transação não está aprovada', async () => {
      // Arrange
      const declinedTransaction = {
        ...mockTransaction,
        status: 'declined'
      };
      
      (Transaction.findOne as jest.Mock).mockResolvedValue(declinedTransaction);

      // Act
      const result = await paymentService.refundTransaction('TXN_123456789');

      // Assert
      expect(result.success).toBe(false);
      expect(result.message).toBe('Apenas transações aprovadas podem ser estornadas');
    });
  });
});
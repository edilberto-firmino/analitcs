export interface Customer {
  _id?: string;
  name: string;
  email: string;
  document: string; // CPF/CNPJ
  phone?: string;
  address?: {
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentMethod {
  type: 'credit_card' | 'debit_card' | 'pix' | 'boleto' | 'paypal';
  details: {
    // Para cartão
    cardNumber?: string;
    cardHolder?: string;
    expiryMonth?: string;
    expiryYear?: string;
    cvv?: string;
    // Para PIX
    pixKey?: string;
    // Para boleto
    dueDate?: Date;
  };
}

export interface Transaction {
  _id?: string;
  transactionId: string; // ID único da transação
  customerId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'approved' | 'declined' | 'cancelled' | 'refunded';
  paymentMethod: PaymentMethod;
  provider: 'stripe' | 'paypal' | 'pagseguro' | 'internal';
  providerTransactionId?: string;
  description?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  processedAt?: Date;
  failureReason?: string;
}

export interface PaymentRequest {
  customerId: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  description?: string;
  metadata?: Record<string, any>;
}

export interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  status?: string;
  message?: string;
  providerResponse?: any;
  redirectUrl?: string; // Para PIX, boleto, etc.
}

export interface WebhookEvent {
  id: string;
  type: string;
  data: any;
  timestamp: Date;
  signature: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp: Date;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
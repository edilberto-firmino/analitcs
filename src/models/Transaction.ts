import mongoose, { Document, Schema } from 'mongoose';

export interface ITransaction extends Document {
  transactionId: string;
  customerId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'approved' | 'declined' | 'cancelled' | 'refunded';
  paymentMethod: {
    type: 'credit_card' | 'debit_card' | 'pix' | 'boleto' | 'paypal';
    details: {
      cardNumber?: string;
      cardHolder?: string;
      expiryMonth?: string;
      expiryYear?: string;
      cvv?: string;
      pixKey?: string;
      dueDate?: Date;
    };
  };
  provider: 'stripe' | 'paypal' | 'pagseguro' | 'internal';
  providerTransactionId?: string;
  description?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  processedAt?: Date;
  failureReason?: string;
}

const paymentMethodDetailsSchema = new Schema({
  cardNumber: { type: String },
  cardHolder: { type: String },
  expiryMonth: { type: String },
  expiryYear: { type: String },
  cvv: { type: String },
  pixKey: { type: String },
  dueDate: { type: Date }
}, { _id: false });

const paymentMethodSchema = new Schema({
  type: { 
    type: String, 
    required: true,
    enum: ['credit_card', 'debit_card', 'pix', 'boleto', 'paypal']
  },
  details: paymentMethodDetailsSchema
}, { _id: false });

const transactionSchema = new Schema({
  transactionId: { 
    type: String, 
    required: true,
    unique: true,
    index: true
  },
  customerId: { 
    type: String, 
    required: true,
    ref: 'Customer',
    index: true
  },
  amount: { 
    type: Number, 
    required: true,
    min: 0.01,
    validate: {
      validator: function(v: number) {
        return v > 0;
      },
      message: 'Valor deve ser maior que zero'
    }
  },
  currency: { 
    type: String, 
    required: true,
    default: 'BRL',
    enum: ['BRL', 'USD', 'EUR']
  },
  status: { 
    type: String, 
    required: true,
    enum: ['pending', 'processing', 'approved', 'declined', 'cancelled', 'refunded'],
    default: 'pending',
    index: true
  },
  paymentMethod: { 
    type: paymentMethodSchema, 
    required: true 
  },
  provider: { 
    type: String, 
    required: true,
    enum: ['stripe', 'paypal', 'pagseguro', 'internal'],
    index: true
  },
  providerTransactionId: { 
    type: String,
    index: true
  },
  description: { 
    type: String,
    maxlength: 500
  },
  metadata: { 
    type: Schema.Types.Mixed,
    default: {}
  },
  processedAt: { 
    type: Date 
  },
  failureReason: { 
    type: String,
    maxlength: 1000
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices compostos para consultas eficientes
transactionSchema.index({ customerId: 1, createdAt: -1 });
transactionSchema.index({ status: 1, createdAt: -1 });
transactionSchema.index({ provider: 1, status: 1 });
transactionSchema.index({ amount: 1, createdAt: -1 });

// Middleware para gerar transactionId único
transactionSchema.pre('save', function(next) {
  if (this.isNew && !this.transactionId) {
    this.transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }
  next();
});

// Middleware para atualizar processedAt quando status muda
transactionSchema.pre('save', function(next) {
  if (this.isModified('status') && ['approved', 'declined', 'cancelled', 'refunded'].includes(this.status)) {
    this.processedAt = new Date();
  }
  next();
});

export const Transaction = mongoose.model<ITransaction>('Transaction', transactionSchema);
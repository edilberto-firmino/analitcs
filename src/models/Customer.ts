import mongoose, { Document, Schema } from 'mongoose';

export interface ICustomer extends Document {
  name: string;
  email: string;
  document: string;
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

const addressSchema = new Schema({
  street: { type: String, required: true },
  number: { type: String, required: true },
  complement: { type: String },
  neighborhood: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zipCode: { type: String, required: true },
  country: { type: String, required: true, default: 'BR' }
}, { _id: false });

const customerSchema = new Schema({
  name: { 
    type: String, 
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  email: { 
    type: String, 
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Email inválido']
  },
  document: { 
    type: String, 
    required: true,
    unique: true,
    trim: true,
    validate: {
      validator: function(v: string) {
        // Validação básica de CPF/CNPJ
        const cleanDoc = v.replace(/\D/g, '');
        return cleanDoc.length === 11 || cleanDoc.length === 14;
      },
      message: 'Documento deve ser um CPF (11 dígitos) ou CNPJ (14 dígitos) válido'
    }
  },
  phone: { 
    type: String,
    trim: true,
    match: [/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'Telefone deve estar no formato (XX) XXXXX-XXXX']
  },
  address: addressSchema
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices para melhor performance
customerSchema.index({ email: 1 });
customerSchema.index({ document: 1 });
customerSchema.index({ createdAt: -1 });

export const Customer = mongoose.model<ICustomer>('Customer', customerSchema);
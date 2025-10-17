import mongoose, { Document, Schema } from 'mongoose';

export interface IWebhookEvent extends Document {
  id: string;
  type: string;
  data: any;
  timestamp: Date;
  signature: string;
  processed: boolean;
  attempts: number;
  lastAttemptAt?: Date;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const webhookEventSchema = new Schema({
  id: { 
    type: String, 
    required: true,
    unique: true,
    index: true
  },
  type: { 
    type: String, 
    required: true,
    index: true
  },
  data: { 
    type: Schema.Types.Mixed, 
    required: true 
  },
  timestamp: { 
    type: Date, 
    required: true,
    index: true
  },
  signature: { 
    type: String, 
    required: true 
  },
  processed: { 
    type: Boolean, 
    default: false,
    index: true
  },
  attempts: { 
    type: Number, 
    default: 0,
    max: 5
  },
  lastAttemptAt: { 
    type: Date 
  },
  errorMessage: { 
    type: String,
    maxlength: 1000
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices para consultas eficientes
webhookEventSchema.index({ processed: 1, attempts: 1 });
webhookEventSchema.index({ type: 1, processed: 1 });
webhookEventSchema.index({ createdAt: -1 });

export const WebhookEvent = mongoose.model<IWebhookEvent>('WebhookEvent', webhookEventSchema);
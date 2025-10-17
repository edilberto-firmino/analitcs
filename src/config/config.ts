import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Servidor
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Banco de dados
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/payment_gateway',
  
  // JWT
  jwtSecret: process.env.JWT_SECRET || 'default-secret-key',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  
  // Provedores de pagamento
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || ''
  },
  
  paypal: {
    clientId: process.env.PAYPAL_CLIENT_ID || '',
    clientSecret: process.env.PAYPAL_CLIENT_SECRET || '',
    sandbox: process.env.NODE_ENV !== 'production'
  },
  
  pagseguro: {
    email: process.env.PAGSEGURO_EMAIL || '',
    token: process.env.PAGSEGURO_TOKEN || '',
    sandbox: process.env.NODE_ENV !== 'production'
  },
  
  // Webhook
  webhookSecret: process.env.WEBHOOK_SECRET || 'default-webhook-secret',
  
  // Rate limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutos
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10)
  },
  
  // Logs
  logLevel: process.env.LOG_LEVEL || 'info',
  
  // Validações
  validation: {
    maxAmount: 100000, // R$ 100.000,00
    minAmount: 0.01,   // R$ 0,01
    supportedCurrencies: ['BRL', 'USD', 'EUR']
  }
};
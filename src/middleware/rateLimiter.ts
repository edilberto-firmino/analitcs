import rateLimit from 'express-rate-limit';
import { config } from '../config/config';

export const rateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    success: false,
    message: 'Muitas tentativas. Tente novamente em alguns minutos.',
    timestamp: new Date()
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Muitas tentativas. Tente novamente em alguns minutos.',
      timestamp: new Date()
    });
  }
});

// Rate limiter mais restritivo para pagamentos
export const paymentRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // 10 tentativas por 15 minutos
  message: {
    success: false,
    message: 'Muitas tentativas de pagamento. Tente novamente em 15 minutos.',
    timestamp: new Date()
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Muitas tentativas de pagamento. Tente novamente em 15 minutos.',
      timestamp: new Date()
    });
  }
});
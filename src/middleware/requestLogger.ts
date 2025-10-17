import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();
  const requestId = uuidv4();
  
  // Adicionar requestId ao request para uso posterior
  (req as any).requestId = requestId;

  // Log da requisição recebida
  logger.info('Requisição recebida', {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    requestId
  });

  // Interceptar o res.end para logar a resposta
  const originalEnd = res.end;
  res.end = function(chunk?: any, encoding?: any) {
    const responseTime = Date.now() - startTime;
    
    logger.apiRequest(
      req.method,
      req.url,
      res.statusCode,
      responseTime,
      {
        requestId,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        contentLength: res.get('Content-Length') || 0
      }
    );

    // Log de erros
    if (res.statusCode >= 400) {
      logger.error('Erro na requisição', {
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
        responseTime,
        requestId,
        ip: req.ip
      });
    }

    // Chamar o método original
    originalEnd.call(this, chunk, encoding);
  };

  next();
};
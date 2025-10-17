import fs from 'fs';
import path from 'path';
import { config } from '../config/config';

export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug'
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  metadata?: any;
  requestId?: string;
  userId?: string;
}

class Logger {
  private logDir: string;
  private currentLogFile: string;

  constructor() {
    this.logDir = path.join(process.cwd(), 'logs');
    this.ensureLogDirectory();
    this.currentLogFile = this.getCurrentLogFile();
  }

  private ensureLogDirectory(): void {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  private getCurrentLogFile(): string {
    const date = new Date().toISOString().split('T')[0];
    return path.join(this.logDir, `payment-gateway-${date}.log`);
  }

  private shouldLog(level: LogLevel): boolean {
    const levels = {
      [LogLevel.ERROR]: 0,
      [LogLevel.WARN]: 1,
      [LogLevel.INFO]: 2,
      [LogLevel.DEBUG]: 3
    };

    const currentLevel = levels[config.logLevel as LogLevel] || levels[LogLevel.INFO];
    return levels[level] <= currentLevel;
  }

  private formatLogEntry(entry: LogEntry): string {
    const logLine = {
      ...entry,
      timestamp: new Date().toISOString()
    };

    return JSON.stringify(logLine) + '\n';
  }

  private writeToFile(entry: LogEntry): void {
    try {
      const logLine = this.formatLogEntry(entry);
      fs.appendFileSync(this.currentLogFile, logLine);
    } catch (error) {
      console.error('Erro ao escrever no arquivo de log:', error);
    }
  }

  private log(level: LogLevel, message: string, metadata?: any, requestId?: string, userId?: string): void {
    if (!this.shouldLog(level)) {
      return;
    }

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      metadata,
      requestId,
      userId
    };

    // Log no console
    const consoleMessage = `[${entry.timestamp}] ${level.toUpperCase()}: ${message}`;
    
    switch (level) {
      case LogLevel.ERROR:
        console.error(consoleMessage, metadata || '');
        break;
      case LogLevel.WARN:
        console.warn(consoleMessage, metadata || '');
        break;
      case LogLevel.INFO:
        console.info(consoleMessage, metadata || '');
        break;
      case LogLevel.DEBUG:
        console.debug(consoleMessage, metadata || '');
        break;
    }

    // Log no arquivo
    this.writeToFile(entry);
  }

  error(message: string, metadata?: any, requestId?: string, userId?: string): void {
    this.log(LogLevel.ERROR, message, metadata, requestId, userId);
  }

  warn(message: string, metadata?: any, requestId?: string, userId?: string): void {
    this.log(LogLevel.WARN, message, metadata, requestId, userId);
  }

  info(message: string, metadata?: any, requestId?: string, userId?: string): void {
    this.log(LogLevel.INFO, message, metadata, requestId, userId);
  }

  debug(message: string, metadata?: any, requestId?: string, userId?: string): void {
    this.log(LogLevel.DEBUG, message, metadata, requestId, userId);
  }

  // Métodos específicos para diferentes tipos de eventos
  paymentProcessed(transactionId: string, amount: number, status: string, metadata?: any): void {
    this.info('Pagamento processado', {
      transactionId,
      amount,
      status,
      ...metadata
    });
  }

  paymentFailed(transactionId: string, reason: string, metadata?: any): void {
    this.error('Pagamento falhou', {
      transactionId,
      reason,
      ...metadata
    });
  }

  customerCreated(customerId: string, email: string, metadata?: any): void {
    this.info('Cliente criado', {
      customerId,
      email,
      ...metadata
    });
  }

  webhookReceived(type: string, eventId: string, metadata?: any): void {
    this.info('Webhook recebido', {
      type,
      eventId,
      ...metadata
    });
  }

  webhookProcessed(eventId: string, success: boolean, metadata?: any): void {
    this.info('Webhook processado', {
      eventId,
      success,
      ...metadata
    });
  }

  apiRequest(method: string, url: string, statusCode: number, responseTime: number, metadata?: any): void {
    this.info('Requisição API', {
      method,
      url,
      statusCode,
      responseTime,
      ...metadata
    });
  }

  securityEvent(event: string, ip: string, userAgent: string, metadata?: any): void {
    this.warn('Evento de segurança', {
      event,
      ip,
      userAgent,
      ...metadata
    });
  }

  // Método para limpar logs antigos (manter apenas últimos 30 dias)
  cleanupOldLogs(): void {
    try {
      const files = fs.readdirSync(this.logDir);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      files.forEach(file => {
        if (file.startsWith('payment-gateway-') && file.endsWith('.log')) {
          const filePath = path.join(this.logDir, file);
          const stats = fs.statSync(filePath);
          
          if (stats.mtime < thirtyDaysAgo) {
            fs.unlinkSync(filePath);
            this.info('Log antigo removido', { file });
          }
        }
      });
    } catch (error) {
      this.error('Erro ao limpar logs antigos', { error: error.message });
    }
  }
}

export const logger = new Logger();
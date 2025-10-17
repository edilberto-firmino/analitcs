import { Transaction } from '../models/Transaction';
import { Customer } from '../models/Customer';
import { WebhookEvent } from '../models/WebhookEvent';
import { logger } from '../utils/logger';

export interface SystemMetrics {
  totalTransactions: number;
  approvedTransactions: number;
  declinedTransactions: number;
  pendingTransactions: number;
  totalVolume: number;
  averageTransactionValue: number;
  totalCustomers: number;
  activeCustomers: number;
  webhookEvents: number;
  processedWebhooks: number;
  failedWebhooks: number;
  systemUptime: number;
  memoryUsage: NodeJS.MemoryUsage;
  timestamp: Date;
}

export class MonitoringService {
  private startTime: number;

  constructor() {
    this.startTime = Date.now();
  }

  async getSystemMetrics(): Promise<SystemMetrics> {
    try {
      // Métricas de transações
      const totalTransactions = await Transaction.countDocuments();
      const approvedTransactions = await Transaction.countDocuments({ status: 'approved' });
      const declinedTransactions = await Transaction.countDocuments({ status: 'declined' });
      const pendingTransactions = await Transaction.countDocuments({ 
        status: { $in: ['pending', 'processing'] } 
      });

      // Volume total
      const volumeResult = await Transaction.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);
      const totalVolume = volumeResult.length > 0 ? volumeResult[0].total : 0;

      // Valor médio das transações
      const avgResult = await Transaction.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: null, average: { $avg: '$amount' } } }
      ]);
      const averageTransactionValue = avgResult.length > 0 ? avgResult[0].average : 0;

      // Métricas de clientes
      const totalCustomers = await Customer.countDocuments();
      const activeCustomers = await Customer.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Últimos 30 dias
      });

      // Métricas de webhooks
      const webhookEvents = await WebhookEvent.countDocuments();
      const processedWebhooks = await WebhookEvent.countDocuments({ processed: true });
      const failedWebhooks = await WebhookEvent.countDocuments({ 
        processed: false, 
        attempts: { $gte: 5 } 
      });

      // Métricas do sistema
      const systemUptime = Date.now() - this.startTime;
      const memoryUsage = process.memoryUsage();

      return {
        totalTransactions,
        approvedTransactions,
        declinedTransactions,
        pendingTransactions,
        totalVolume,
        averageTransactionValue,
        totalCustomers,
        activeCustomers,
        webhookEvents,
        processedWebhooks,
        failedWebhooks,
        systemUptime,
        memoryUsage,
        timestamp: new Date()
      };

    } catch (error) {
      logger.error('Erro ao obter métricas do sistema', { error: error.message });
      throw error;
    }
  }

  async getTransactionMetrics(timeframe: 'hour' | 'day' | 'week' | 'month' = 'day'): Promise<any> {
    try {
      const now = new Date();
      let startDate: Date;

      switch (timeframe) {
        case 'hour':
          startDate = new Date(now.getTime() - 60 * 60 * 1000);
          break;
        case 'day':
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          break;
        case 'week':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      }

      const metrics = await Transaction.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              status: '$status',
              provider: '$provider',
              paymentMethod: '$paymentMethod.type'
            },
            count: { $sum: 1 },
            totalAmount: { $sum: '$amount' },
            averageAmount: { $avg: '$amount' }
          }
        },
        {
          $sort: { count: -1 }
        }
      ]);

      return {
        timeframe,
        startDate,
        endDate: now,
        metrics
      };

    } catch (error) {
      logger.error('Erro ao obter métricas de transações', { error: error.message });
      throw error;
    }
  }

  async getPerformanceMetrics(): Promise<any> {
    try {
      const memoryUsage = process.memoryUsage();
      const cpuUsage = process.cpuUsage();
      
      return {
        memory: {
          rss: Math.round(memoryUsage.rss / 1024 / 1024), // MB
          heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
          heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
          external: Math.round(memoryUsage.external / 1024 / 1024), // MB
        },
        cpu: {
          user: cpuUsage.user,
          system: cpuUsage.system
        },
        uptime: process.uptime(),
        platform: process.platform,
        nodeVersion: process.version,
        timestamp: new Date()
      };

    } catch (error) {
      logger.error('Erro ao obter métricas de performance', { error: error.message });
      throw error;
    }
  }

  async checkSystemHealth(): Promise<{ healthy: boolean; issues: string[] }> {
    const issues: string[] = [];

    try {
      // Verificar conexão com banco de dados
      await Transaction.findOne().limit(1);
    } catch (error) {
      issues.push('Problema de conexão com o banco de dados');
    }

    // Verificar uso de memória
    const memoryUsage = process.memoryUsage();
    const memoryUsagePercent = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;
    
    if (memoryUsagePercent > 90) {
      issues.push('Uso de memória muito alto (>90%)');
    }

    // Verificar webhooks falhados
    const failedWebhooks = await WebhookEvent.countDocuments({
      processed: false,
      attempts: { $gte: 5 }
    });

    if (failedWebhooks > 10) {
      issues.push(`${failedWebhooks} webhooks falharam após 5 tentativas`);
    }

    // Verificar transações pendentes há muito tempo
    const oldPendingTransactions = await Transaction.countDocuments({
      status: 'pending',
      createdAt: { $lt: new Date(Date.now() - 30 * 60 * 1000) } // Mais de 30 minutos
    });

    if (oldPendingTransactions > 5) {
      issues.push(`${oldPendingTransactions} transações pendentes há mais de 30 minutos`);
    }

    return {
      healthy: issues.length === 0,
      issues
    };

  } catch (error) {
    logger.error('Erro ao verificar saúde do sistema', { error: error.message });
    return {
      healthy: false,
      issues: ['Erro ao verificar saúde do sistema']
    };
  }

  async generateReport(): Promise<any> {
    try {
      const systemMetrics = await this.getSystemMetrics();
      const transactionMetrics = await this.getTransactionMetrics('day');
      const performanceMetrics = await this.getPerformanceMetrics();
      const healthCheck = await this.checkSystemHealth();

      return {
        system: systemMetrics,
        transactions: transactionMetrics,
        performance: performanceMetrics,
        health: healthCheck,
        generatedAt: new Date()
      };

    } catch (error) {
      logger.error('Erro ao gerar relatório', { error: error.message });
      throw error;
    }
  }
}
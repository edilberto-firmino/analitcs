import { Request, Response } from 'express';
import { MonitoringService } from '../services/MonitoringService';
import { ApiResponse } from '../types';

export class MonitoringController {
  private monitoringService: MonitoringService;

  constructor() {
    this.monitoringService = new MonitoringService();
  }

  async getMetrics(req: Request, res: Response): Promise<void> {
    try {
      const metrics = await this.monitoringService.getSystemMetrics();

      res.json({
        success: true,
        data: metrics,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao obter métricas:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async getTransactionMetrics(req: Request, res: Response): Promise<void> {
    try {
      const timeframe = (req.query.timeframe as 'hour' | 'day' | 'week' | 'month') || 'day';
      const metrics = await this.monitoringService.getTransactionMetrics(timeframe);

      res.json({
        success: true,
        data: metrics,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao obter métricas de transações:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async getPerformanceMetrics(req: Request, res: Response): Promise<void> {
    try {
      const metrics = await this.monitoringService.getPerformanceMetrics();

      res.json({
        success: true,
        data: metrics,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao obter métricas de performance:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async getHealthCheck(req: Request, res: Response): Promise<void> {
    try {
      const health = await this.monitoringService.checkSystemHealth();

      const statusCode = health.healthy ? 200 : 503;

      res.status(statusCode).json({
        success: health.healthy,
        data: health,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao verificar saúde do sistema:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async getReport(req: Request, res: Response): Promise<void> {
    try {
      const report = await this.monitoringService.generateReport();

      res.json({
        success: true,
        data: report,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }
}
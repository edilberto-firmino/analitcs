import { Request, Response } from 'express';
import { CustomerService } from '../services/CustomerService';
import { ApiResponse, PaginationParams } from '../types';
import { validationSchemas } from '../middleware/validation';

export class CustomerController {
  private customerService: CustomerService;

  constructor() {
    this.customerService = new CustomerService();
  }

  async createCustomer(req: Request, res: Response): Promise<void> {
    try {
      const { error, value } = validationSchemas.customer.validate(req.body);
      if (error) {
        res.status(400).json({
          success: false,
          message: 'Dados inválidos',
          error: error.details[0].message,
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      const customer = await this.customerService.createCustomer(value);

      res.status(201).json({
        success: true,
        data: customer,
        message: 'Cliente criado com sucesso',
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao criar cliente:', error);
      
      if (error.message.includes('já cadastrado')) {
        res.status(409).json({
          success: false,
          message: error.message,
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async getCustomer(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;

      if (!customerId) {
        res.status(400).json({
          success: false,
          message: 'ID do cliente é obrigatório',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      const customer = await this.customerService.getCustomerById(customerId);

      if (!customer) {
        res.status(404).json({
          success: false,
          message: 'Cliente não encontrado',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      res.json({
        success: true,
        data: customer,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao buscar cliente:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async updateCustomer(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const { error, value } = validationSchemas.customerUpdate.validate(req.body);

      if (error) {
        res.status(400).json({
          success: false,
          message: 'Dados inválidos',
          error: error.details[0].message,
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      if (!customerId) {
        res.status(400).json({
          success: false,
          message: 'ID do cliente é obrigatório',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      const customer = await this.customerService.updateCustomer(customerId, value);

      if (!customer) {
        res.status(404).json({
          success: false,
          message: 'Cliente não encontrado',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      res.json({
        success: true,
        data: customer,
        message: 'Cliente atualizado com sucesso',
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao atualizar cliente:', error);
      
      if (error.message.includes('já cadastrado')) {
        res.status(409).json({
          success: false,
          message: error.message,
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async deleteCustomer(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;

      if (!customerId) {
        res.status(400).json({
          success: false,
          message: 'ID do cliente é obrigatório',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      const deleted = await this.customerService.deleteCustomer(customerId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          message: 'Cliente não encontrado',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      res.json({
        success: true,
        message: 'Cliente removido com sucesso',
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao remover cliente:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async listCustomers(req: Request, res: Response): Promise<void> {
    try {
      const params: PaginationParams = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        sortBy: req.query.sortBy as string || 'createdAt',
        sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc'
      };

      const result = await this.customerService.listCustomers(params);

      res.json({
        success: true,
        data: result,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao listar clientes:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }

  async searchCustomers(req: Request, res: Response): Promise<void> {
    try {
      const { q } = req.query;
      const params: PaginationParams = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        sortBy: req.query.sortBy as string || 'createdAt',
        sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc'
      };

      if (!q) {
        res.status(400).json({
          success: false,
          message: 'Parâmetro de busca (q) é obrigatório',
          timestamp: new Date()
        } as ApiResponse);
        return;
      }

      const result = await this.customerService.searchCustomers(q as string, params);

      res.json({
        success: true,
        data: result,
        timestamp: new Date()
      } as ApiResponse);

    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        timestamp: new Date()
      } as ApiResponse);
    }
  }
}
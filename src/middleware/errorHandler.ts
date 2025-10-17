import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

export const errorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Erro capturado:', error);

  // Erro de validação do Mongoose
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map((err: any) => err.message);
    res.status(400).json({
      success: false,
      message: 'Erro de validação',
      error: errors.join(', '),
      timestamp: new Date()
    } as ApiResponse);
    return;
  }

  // Erro de duplicação do Mongoose
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    res.status(409).json({
      success: false,
      message: `${field} já está em uso`,
      timestamp: new Date()
    } as ApiResponse);
    return;
  }

  // Erro de cast do Mongoose
  if (error.name === 'CastError') {
    res.status(400).json({
      success: false,
      message: 'ID inválido',
      timestamp: new Date()
    } as ApiResponse);
    return;
  }

  // Erro de JWT
  if (error.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      message: 'Token inválido',
      timestamp: new Date()
    } as ApiResponse);
    return;
  }

  if (error.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      message: 'Token expirado',
      timestamp: new Date()
    } as ApiResponse);
    return;
  }

  // Erro padrão
  res.status(500).json({
    success: false,
    message: 'Erro interno do servidor',
    timestamp: new Date()
  } as ApiResponse);
};
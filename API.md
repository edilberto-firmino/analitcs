# 📚 Documentação da API - Payment Gateway

## Visão Geral

A API do Payment Gateway oferece endpoints para processamento de pagamentos, gestão de clientes, webhooks e monitoramento. Todos os endpoints retornam respostas em JSON com estrutura padronizada.

## Estrutura de Resposta

### Sucesso
```json
{
  "success": true,
  "data": { ... },
  "message": "Operação realizada com sucesso",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Erro
```json
{
  "success": false,
  "message": "Descrição do erro",
  "error": "Detalhes adicionais do erro",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Autenticação

Atualmente, a API não requer autenticação. Em produção, implemente JWT ou API keys.

## Rate Limiting

- **Geral**: 100 requisições por 15 minutos
- **Pagamentos**: 10 requisições por 15 minutos

## Códigos de Status HTTP

- `200` - Sucesso
- `201` - Criado com sucesso
- `400` - Dados inválidos
- `401` - Não autorizado
- `404` - Recurso não encontrado
- `409` - Conflito (recurso já existe)
- `429` - Muitas requisições
- `500` - Erro interno do servidor
- `503` - Serviço indisponível

---

## 💳 Pagamentos

### Processar Pagamento

Cria uma nova transação de pagamento.

**Endpoint:** `POST /api/payments/process`

**Body:**
```json
{
  "customerId": "string (obrigatório)",
  "amount": "number (obrigatório, min: 0.01, max: 100000)",
  "currency": "string (obrigatório, enum: BRL, USD, EUR)",
  "paymentMethod": {
    "type": "string (obrigatório, enum: credit_card, debit_card, pix, boleto, paypal)",
    "details": {
      // Para cartão de crédito/débito
      "cardNumber": "string (obrigatório para cartão)",
      "cardHolder": "string (obrigatório para cartão)",
      "expiryMonth": "string (obrigatório para cartão, formato: MM)",
      "expiryYear": "string (obrigatório para cartão, formato: YYYY)",
      "cvv": "string (obrigatório para cartão, 3-4 dígitos)",
      
      // Para PIX
      "pixKey": "string (obrigatório para PIX)",
      
      // Para boleto
      "dueDate": "date (obrigatório para boleto)"
    }
  },
  "description": "string (opcional, max: 500)",
  "metadata": "object (opcional)"
}
```

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "success": true,
    "transactionId": "TXN_123456789",
    "status": "approved",
    "message": "Pagamento aprovado com sucesso",
    "providerResponse": { ... },
    "redirectUrl": "https://pagseguro.com.br/pix/qr/..." // Para PIX/boleto
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Buscar Transação

Retorna os detalhes de uma transação específica.

**Endpoint:** `GET /api/payments/transaction/{transactionId}`

**Parâmetros:**
- `transactionId` (string, obrigatório): ID da transação

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "transactionId": "TXN_123456789",
    "customerId": "507f1f77bcf86cd799439012",
    "amount": 100.50,
    "currency": "BRL",
    "status": "approved",
    "paymentMethod": {
      "type": "credit_card",
      "details": { ... }
    },
    "provider": "stripe",
    "providerTransactionId": "pi_1234567890",
    "description": "Pagamento de teste",
    "metadata": {},
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "processedAt": "2024-01-01T00:00:00.000Z"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Listar Transações do Cliente

Retorna uma lista paginada de transações de um cliente.

**Endpoint:** `GET /api/payments/customer/{customerId}/transactions`

**Parâmetros:**
- `customerId` (string, obrigatório): ID do cliente
- `page` (number, opcional): Página (padrão: 1)
- `limit` (number, opcional): Itens por página (padrão: 10, max: 100)

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "transactionId": "TXN_123456789",
        "amount": 100.50,
        "status": "approved",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Estornar Pagamento

Estorna um pagamento aprovado.

**Endpoint:** `POST /api/payments/refund/{transactionId}`

**Parâmetros:**
- `transactionId` (string, obrigatório): ID da transação

**Body:**
```json
{
  "amount": 50.25 // opcional, se não informado estorna o valor total
}
```

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "success": true,
    "transactionId": "refund_123456789",
    "status": "refunded",
    "message": "Estorno processado com sucesso",
    "providerResponse": { ... }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Métodos de Pagamento Disponíveis

Retorna a lista de métodos de pagamento suportados.

**Endpoint:** `GET /api/payments/methods`

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": [
    {
      "type": "credit_card",
      "name": "Cartão de Crédito",
      "description": "Visa, Mastercard, American Express",
      "supported": true
    },
    {
      "type": "debit_card",
      "name": "Cartão de Débito",
      "description": "Visa, Mastercard",
      "supported": true
    },
    {
      "type": "pix",
      "name": "PIX",
      "description": "Transferência instantânea",
      "supported": true
    },
    {
      "type": "boleto",
      "name": "Boleto Bancário",
      "description": "Pagamento em até 3 dias úteis",
      "supported": true
    },
    {
      "type": "paypal",
      "name": "PayPal",
      "description": "Pagamento via PayPal",
      "supported": true
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## 👥 Clientes

### Criar Cliente

Cria um novo cliente no sistema.

**Endpoint:** `POST /api/customers`

**Body:**
```json
{
  "name": "string (obrigatório, min: 2, max: 100)",
  "email": "string (obrigatório, email válido)",
  "document": "string (obrigatório, CPF: 11 dígitos ou CNPJ: 14 dígitos)",
  "phone": "string (opcional, formato: (XX) XXXXX-XXXX)",
  "address": {
    "street": "string (obrigatório, min: 2, max: 100)",
    "number": "string (obrigatório, min: 1, max: 10)",
    "complement": "string (opcional, max: 50)",
    "neighborhood": "string (obrigatório, min: 2, max: 50)",
    "city": "string (obrigatório, min: 2, max: 50)",
    "state": "string (obrigatório, 2 caracteres)",
    "zipCode": "string (obrigatório, formato: 00000-000)",
    "country": "string (opcional, padrão: BR, 2 caracteres)"
  }
}
```

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "João Silva",
    "email": "joao@exemplo.com",
    "document": "12345678901",
    "phone": "(11) 99999-9999",
    "address": { ... },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "Cliente criado com sucesso",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Buscar Cliente

Retorna os detalhes de um cliente específico.

**Endpoint:** `GET /api/customers/{customerId}`

**Parâmetros:**
- `customerId` (string, obrigatório): ID do cliente

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "João Silva",
    "email": "joao@exemplo.com",
    "document": "12345678901",
    "phone": "(11) 99999-9999",
    "address": { ... },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Atualizar Cliente

Atualiza os dados de um cliente existente.

**Endpoint:** `PUT /api/customers/{customerId}`

**Parâmetros:**
- `customerId` (string, obrigatório): ID do cliente

**Body:** (todos os campos são opcionais)
```json
{
  "name": "string (min: 2, max: 100)",
  "email": "string (email válido)",
  "document": "string (CPF: 11 dígitos ou CNPJ: 14 dígitos)",
  "phone": "string (formato: (XX) XXXXX-XXXX)",
  "address": { ... }
}
```

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "João Silva Santos",
    "email": "joao@exemplo.com",
    "document": "12345678901",
    "phone": "(11) 88888-8888",
    "address": { ... },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "Cliente atualizado com sucesso",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Listar Clientes

Retorna uma lista paginada de clientes.

**Endpoint:** `GET /api/customers`

**Query Parameters:**
- `page` (number, opcional): Página (padrão: 1)
- `limit` (number, opcional): Itens por página (padrão: 10, max: 100)
- `sortBy` (string, opcional): Campo para ordenação (padrão: createdAt)
- `sortOrder` (string, opcional): Ordem da ordenação (asc/desc, padrão: desc)

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "name": "João Silva",
        "email": "joao@exemplo.com",
        "document": "12345678901",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Buscar Clientes

Busca clientes por nome, email ou documento.

**Endpoint:** `GET /api/customers/search`

**Query Parameters:**
- `q` (string, obrigatório): Termo de busca
- `page` (number, opcional): Página (padrão: 1)
- `limit` (number, opcional): Itens por página (padrão: 10, max: 100)
- `sortBy` (string, opcional): Campo para ordenação (padrão: createdAt)
- `sortOrder` (string, opcional): Ordem da ordenação (asc/desc, padrão: desc)

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "name": "João Silva",
        "email": "joao@exemplo.com",
        "document": "12345678901",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 5,
      "totalPages": 1
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Excluir Cliente

Remove um cliente do sistema.

**Endpoint:** `DELETE /api/customers/{customerId}`

**Parâmetros:**
- `customerId` (string, obrigatório): ID do cliente

**Resposta de Sucesso:**
```json
{
  "success": true,
  "message": "Cliente removido com sucesso",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## 🔗 Webhooks

### Receber Webhook

Endpoint para receber notificações de webhooks externos.

**Endpoint:** `POST /api/webhooks/receive`

**Headers:**
- `X-Webhook-Signature` (string, obrigatório): Assinatura do webhook

**Body:**
```json
{
  "type": "string (obrigatório)",
  "data": "object (obrigatório)"
}
```

**Resposta de Sucesso:**
```json
{
  "success": true,
  "message": "Webhook recebido com sucesso",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Processar Webhook

Processa um evento de webhook específico.

**Endpoint:** `POST /api/webhooks/process/{eventId}`

**Parâmetros:**
- `eventId` (string, obrigatório): ID do evento

**Resposta de Sucesso:**
```json
{
  "success": true,
  "message": "Webhook processado com sucesso",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Processar Webhooks Pendentes

Processa todos os webhooks pendentes.

**Endpoint:** `POST /api/webhooks/process-pending`

**Resposta de Sucesso:**
```json
{
  "success": true,
  "message": "Webhooks pendentes processados",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Listar Eventos de Webhook

Retorna uma lista paginada de eventos de webhook.

**Endpoint:** `GET /api/webhooks/events`

**Query Parameters:**
- `page` (number, opcional): Página (padrão: 1)
- `limit` (number, opcional): Itens por página (padrão: 10, max: 100)
- `processed` (boolean, opcional): Filtrar por status de processamento

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "_id": "507f1f77bcf86cd799439013",
        "id": "webhook_123456789",
        "type": "payment.approved",
        "data": { ... },
        "timestamp": "2024-01-01T00:00:00.000Z",
        "signature": "sha256=...",
        "processed": true,
        "attempts": 1,
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## 📊 Monitoramento

### Métricas do Sistema

Retorna métricas gerais do sistema.

**Endpoint:** `GET /api/monitoring/metrics`

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "totalTransactions": 1234,
    "approvedTransactions": 1156,
    "declinedTransactions": 78,
    "pendingTransactions": 0,
    "totalVolume": 45678.90,
    "averageTransactionValue": 39.55,
    "totalCustomers": 89,
    "activeCustomers": 67,
    "webhookEvents": 2345,
    "processedWebhooks": 2300,
    "failedWebhooks": 45,
    "systemUptime": 86400000,
    "memoryUsage": {
      "rss": 45.2,
      "heapTotal": 20.1,
      "heapUsed": 15.8,
      "external": 2.3
    },
    "timestamp": "2024-01-01T00:00:00.000Z"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Métricas de Transações

Retorna métricas detalhadas de transações por período.

**Endpoint:** `GET /api/monitoring/transactions`

**Query Parameters:**
- `timeframe` (string, opcional): Período (hour/day/week/month, padrão: day)

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "timeframe": "day",
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": "2024-01-02T00:00:00.000Z",
    "metrics": [
      {
        "_id": {
          "status": "approved",
          "provider": "stripe",
          "paymentMethod": "credit_card"
        },
        "count": 45,
        "totalAmount": 2250.00,
        "averageAmount": 50.00
      }
    ]
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Métricas de Performance

Retorna métricas de performance do sistema.

**Endpoint:** `GET /api/monitoring/performance`

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "memory": {
      "rss": 45.2,
      "heapTotal": 20.1,
      "heapUsed": 15.8,
      "external": 2.3
    },
    "cpu": {
      "user": 1234567,
      "system": 234567
    },
    "uptime": 86400,
    "platform": "linux",
    "nodeVersion": "v18.17.0",
    "timestamp": "2024-01-01T00:00:00.000Z"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Health Check

Verifica a saúde do sistema.

**Endpoint:** `GET /api/monitoring/health`

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "healthy": true,
    "issues": []
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

**Resposta de Erro (503):**
```json
{
  "success": false,
  "data": {
    "healthy": false,
    "issues": [
      "Problema de conexão com o banco de dados",
      "Uso de memória muito alto (>90%)"
    ]
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Relatório Completo

Gera um relatório completo do sistema.

**Endpoint:** `GET /api/monitoring/report`

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "system": { ... },
    "transactions": { ... },
    "performance": { ... },
    "health": { ... },
    "generatedAt": "2024-01-01T00:00:00.000Z"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## 🚨 Códigos de Erro Comuns

### 400 - Bad Request
- Dados de entrada inválidos
- Validação falhou
- Parâmetros obrigatórios ausentes

### 404 - Not Found
- Recurso não encontrado
- Cliente/transação inexistente

### 409 - Conflict
- Email/documento já cadastrado
- Recurso já existe

### 429 - Too Many Requests
- Rate limit excedido
- Muitas tentativas de pagamento

### 500 - Internal Server Error
- Erro interno do servidor
- Falha na conexão com banco de dados

### 503 - Service Unavailable
- Sistema indisponível
- Problemas de saúde do sistema

---

## 🔧 Exemplos de Uso

### Exemplo Completo: Processar Pagamento

```bash
# 1. Criar cliente
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao@exemplo.com",
    "document": "12345678901",
    "phone": "(11) 99999-9999"
  }'

# 2. Processar pagamento
curl -X POST http://localhost:3000/api/payments/process \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "507f1f77bcf86cd799439012",
    "amount": 100.50,
    "currency": "BRL",
    "paymentMethod": {
      "type": "credit_card",
      "details": {
        "cardNumber": "4111111111111111",
        "cardHolder": "João Silva",
        "expiryMonth": "12",
        "expiryYear": "2025",
        "cvv": "123"
      }
    },
    "description": "Pagamento de teste"
  }'

# 3. Verificar status da transação
curl http://localhost:3000/api/payments/transaction/TXN_123456789
```

### Exemplo: Webhook

```bash
# Simular webhook de pagamento aprovado
curl -X POST http://localhost:3000/api/webhooks/receive \
  -H "Content-Type: application/json" \
  -H "X-Webhook-Signature: sha256=abc123..." \
  -d '{
    "type": "payment.approved",
    "data": {
      "transactionId": "TXN_123456789",
      "amount": 100.50,
      "status": "approved"
    }
  }'
```

---

## 📝 Notas Importantes

1. **Validação**: Todos os dados de entrada são validados rigorosamente
2. **Rate Limiting**: Respeite os limites de requisições
3. **Logs**: Todas as operações são logadas para auditoria
4. **Webhooks**: Implemente retry logic para webhooks falhados
5. **Segurança**: Em produção, implemente autenticação e autorização
6. **Monitoramento**: Use os endpoints de monitoramento para acompanhar a saúde do sistema

---

Para mais informações, consulte o [README.md](README.md) ou abra uma issue no repositório.
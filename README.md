# 💳 Payment Gateway

Sistema completo de gateway de pagamento desenvolvido em Node.js com TypeScript, Express e MongoDB.

## 🚀 Funcionalidades

- **Processamento de Pagamentos**: Suporte a múltiplos métodos de pagamento (cartão, PIX, boleto, PayPal)
- **Integração com Provedores**: Stripe, PayPal e PagSeguro (simulados)
- **Gestão de Clientes**: CRUD completo para clientes
- **Sistema de Webhooks**: Notificações em tempo real
- **Dashboard Administrativo**: Interface web para gerenciamento
- **Monitoramento**: Métricas e logs detalhados
- **Rate Limiting**: Proteção contra abuso
- **Validação de Dados**: Validação robusta com Joi

## 🛠️ Tecnologias

- **Backend**: Node.js, TypeScript, Express
- **Banco de Dados**: MongoDB com Mongoose
- **Validação**: Joi
- **Logs**: Sistema customizado de logging
- **Segurança**: Helmet, CORS, Rate Limiting
- **Frontend**: HTML, CSS, JavaScript vanilla

## 📋 Pré-requisitos

- Node.js 18+ 
- MongoDB 5.0+
- npm ou yarn

## 🔧 Instalação

1. **Clone o repositório**
```bash
git clone <repository-url>
cd payment-gateway
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure as variáveis de ambiente**
```bash
cp .env.example .env
# Edite o arquivo .env com suas configurações
```

4. **Inicie o MongoDB**
```bash
# Certifique-se de que o MongoDB está rodando
mongod
```

5. **Execute o projeto**
```bash
# Desenvolvimento
npm run dev

# Produção
npm run build
npm start
```

## 🌐 Endpoints da API

### Base URL
```
http://localhost:3000/api
```

### Health Check
```http
GET /api/health
```

### Pagamentos

#### Processar Pagamento
```http
POST /api/payments/process
Content-Type: application/json

{
  "customerId": "string",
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
}
```

#### Buscar Transação
```http
GET /api/payments/transaction/{transactionId}
```

#### Listar Transações do Cliente
```http
GET /api/payments/customer/{customerId}/transactions?page=1&limit=10
```

#### Estornar Pagamento
```http
POST /api/payments/refund/{transactionId}
Content-Type: application/json

{
  "amount": 50.25
}
```

#### Métodos de Pagamento Disponíveis
```http
GET /api/payments/methods
```

### Clientes

#### Criar Cliente
```http
POST /api/customers
Content-Type: application/json

{
  "name": "João Silva",
  "email": "joao@exemplo.com",
  "document": "12345678901",
  "phone": "(11) 99999-9999",
  "address": {
    "street": "Rua das Flores",
    "number": "123",
    "neighborhood": "Centro",
    "city": "São Paulo",
    "state": "SP",
    "zipCode": "01234-567",
    "country": "BR"
  }
}
```

#### Buscar Cliente
```http
GET /api/customers/{customerId}
```

#### Atualizar Cliente
```http
PUT /api/customers/{customerId}
Content-Type: application/json

{
  "name": "João Silva Santos",
  "phone": "(11) 88888-8888"
}
```

#### Listar Clientes
```http
GET /api/customers?page=1&limit=10&sortBy=createdAt&sortOrder=desc
```

#### Buscar Clientes
```http
GET /api/customers/search?q=joão&page=1&limit=10
```

#### Excluir Cliente
```http
DELETE /api/customers/{customerId}
```

### Webhooks

#### Receber Webhook
```http
POST /api/webhooks/receive
Content-Type: application/json
X-Webhook-Signature: sha256=...

{
  "type": "payment.approved",
  "data": {
    "transactionId": "TXN_123456789",
    "amount": 100.50,
    "status": "approved"
  }
}
```

#### Processar Webhook
```http
POST /api/webhooks/process/{eventId}
```

#### Processar Webhooks Pendentes
```http
POST /api/webhooks/process-pending
```

#### Listar Eventos de Webhook
```http
GET /api/webhooks/events?page=1&limit=10&processed=true
```

### Monitoramento

#### Métricas do Sistema
```http
GET /api/monitoring/metrics
```

#### Métricas de Transações
```http
GET /api/monitoring/transactions?timeframe=day
```

#### Métricas de Performance
```http
GET /api/monitoring/performance
```

#### Health Check
```http
GET /api/monitoring/health
```

#### Relatório Completo
```http
GET /api/monitoring/report
```

## 🎨 Dashboard

Acesse o dashboard administrativo em:
```
http://localhost:3000
```

O dashboard inclui:
- Processamento de pagamentos
- Gestão de clientes
- Monitoramento de webhooks
- Métricas em tempo real

## 🔒 Segurança

- **Rate Limiting**: Proteção contra ataques de força bruta
- **Validação de Dados**: Validação rigorosa de entrada
- **CORS**: Configuração adequada de CORS
- **Helmet**: Headers de segurança
- **Logs de Segurança**: Monitoramento de eventos suspeitos

## 📊 Logs

Os logs são salvos em:
```
logs/payment-gateway-YYYY-MM-DD.log
```

Níveis de log:
- `ERROR`: Erros críticos
- `WARN`: Avisos importantes
- `INFO`: Informações gerais
- `DEBUG`: Informações de debug

## 🧪 Testes

```bash
# Executar testes
npm test

# Executar testes com coverage
npm run test:coverage
```

## 📝 Scripts Disponíveis

```bash
npm run dev          # Desenvolvimento com hot reload
npm run build        # Build para produção
npm start            # Iniciar em produção
npm run lint         # Verificar código
npm run lint:fix     # Corrigir problemas de lint
```

## 🚀 Deploy

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["npm", "start"]
```

### Variáveis de Ambiente de Produção

```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://mongodb:27017/payment_gateway
JWT_SECRET=your-super-secret-jwt-key
WEBHOOK_SECRET=your-webhook-secret-key
```

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 📞 Suporte

Para suporte, envie um email para suporte@paymentgateway.com ou abra uma issue no GitHub.

---

Desenvolvido com ❤️ pela equipe Payment Gateway
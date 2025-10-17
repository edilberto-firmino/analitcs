// Script de inicialização do MongoDB
db = db.getSiblingDB('payment_gateway');

// Criar usuário para a aplicação
db.createUser({
  user: 'payment_gateway_user',
  pwd: 'payment_gateway_password',
  roles: [
    {
      role: 'readWrite',
      db: 'payment_gateway'
    }
  ]
});

// Criar índices para melhor performance
db.customers.createIndex({ email: 1 }, { unique: true });
db.customers.createIndex({ document: 1 }, { unique: true });
db.customers.createIndex({ createdAt: -1 });

db.transactions.createIndex({ transactionId: 1 }, { unique: true });
db.transactions.createIndex({ customerId: 1, createdAt: -1 });
db.transactions.createIndex({ status: 1, createdAt: -1 });
db.transactions.createIndex({ provider: 1, status: 1 });
db.transactions.createIndex({ amount: 1, createdAt: -1 });

db.webhookevents.createIndex({ id: 1 }, { unique: true });
db.webhookevents.createIndex({ processed: 1, attempts: 1 });
db.webhookevents.createIndex({ type: 1, processed: 1 });
db.webhookevents.createIndex({ createdAt: -1 });

print('Database payment_gateway initialized successfully!');
// Exemplos de uso da API Payment Gateway
const API_BASE = 'http://localhost:3000/api';

// Função auxiliar para fazer requisições
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = await fetch(url, { ...defaultOptions, ...options });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(`Erro ${response.status}: ${data.message}`);
  }

  return data;
}

// Exemplo 1: Criar cliente
async function createCustomer() {
  console.log('👤 Criando cliente...');
  
  try {
    const customer = await apiRequest('/customers', {
      method: 'POST',
      body: JSON.stringify({
        name: 'João Silva',
        email: 'joao@exemplo.com',
        document: '12345678901',
        phone: '(11) 99999-9999',
        address: {
          street: 'Rua das Flores',
          number: '123',
          neighborhood: 'Centro',
          city: 'São Paulo',
          state: 'SP',
          zipCode: '01234-567',
          country: 'BR'
        }
      })
    });

    console.log('✅ Cliente criado:', customer.data._id);
    return customer.data._id;
  } catch (error) {
    console.error('❌ Erro ao criar cliente:', error.message);
    throw error;
  }
}

// Exemplo 2: Processar pagamento com cartão de crédito
async function processCreditCardPayment(customerId) {
  console.log('💳 Processando pagamento com cartão de crédito...');
  
  try {
    const payment = await apiRequest('/payments/process', {
      method: 'POST',
      body: JSON.stringify({
        customerId: customerId,
        amount: 100.50,
        currency: 'BRL',
        paymentMethod: {
          type: 'credit_card',
          details: {
            cardNumber: '4111111111111111',
            cardHolder: 'João Silva',
            expiryMonth: '12',
            expiryYear: '2025',
            cvv: '123'
          }
        },
        description: 'Pagamento de teste - Cartão de Crédito'
      })
    });

    console.log('✅ Pagamento processado:', payment.data.transactionId);
    return payment.data.transactionId;
  } catch (error) {
    console.error('❌ Erro ao processar pagamento:', error.message);
    throw error;
  }
}

// Exemplo 3: Processar pagamento PIX
async function processPixPayment(customerId) {
  console.log('🔗 Processando pagamento PIX...');
  
  try {
    const payment = await apiRequest('/payments/process', {
      method: 'POST',
      body: JSON.stringify({
        customerId: customerId,
        amount: 75.00,
        currency: 'BRL',
        paymentMethod: {
          type: 'pix',
          details: {
            pixKey: 'joao@exemplo.com'
          }
        },
        description: 'Pagamento de teste - PIX'
      })
    });

    console.log('✅ Pagamento PIX processado:', payment.data.transactionId);
    if (payment.data.redirectUrl) {
      console.log('🔗 URL do PIX:', payment.data.redirectUrl);
    }
    return payment.data.transactionId;
  } catch (error) {
    console.error('❌ Erro ao processar PIX:', error.message);
    throw error;
  }
}

// Exemplo 4: Processar pagamento boleto
async function processBoletoPayment(customerId) {
  console.log('📄 Processando pagamento boleto...');
  
  try {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 3); // Vencimento em 3 dias

    const payment = await apiRequest('/payments/process', {
      method: 'POST',
      body: JSON.stringify({
        customerId: customerId,
        amount: 200.00,
        currency: 'BRL',
        paymentMethod: {
          type: 'boleto',
          details: {
            dueDate: dueDate.toISOString()
          }
        },
        description: 'Pagamento de teste - Boleto'
      })
    });

    console.log('✅ Boleto processado:', payment.data.transactionId);
    if (payment.data.redirectUrl) {
      console.log('🔗 URL do boleto:', payment.data.redirectUrl);
    }
    return payment.data.transactionId;
  } catch (error) {
    console.error('❌ Erro ao processar boleto:', error.message);
    throw error;
  }
}

// Exemplo 5: Buscar transação
async function getTransaction(transactionId) {
  console.log('🔍 Buscando transação...');
  
  try {
    const transaction = await apiRequest(`/payments/transaction/${transactionId}`);
    console.log('✅ Transação encontrada:', {
      id: transaction.data.transactionId,
      status: transaction.data.status,
      amount: transaction.data.amount,
      currency: transaction.data.currency
    });
    return transaction.data;
  } catch (error) {
    console.error('❌ Erro ao buscar transação:', error.message);
    throw error;
  }
}

// Exemplo 6: Listar transações do cliente
async function getCustomerTransactions(customerId) {
  console.log('📋 Listando transações do cliente...');
  
  try {
    const transactions = await apiRequest(`/payments/customer/${customerId}/transactions?page=1&limit=10`);
    console.log(`✅ Encontradas ${transactions.data.pagination.total} transações:`);
    
    transactions.data.data.forEach((tx, index) => {
      console.log(`  ${index + 1}. ${tx.transactionId} - R$ ${tx.amount} - ${tx.status}`);
    });
    
    return transactions.data;
  } catch (error) {
    console.error('❌ Erro ao listar transações:', error.message);
    throw error;
  }
}

// Exemplo 7: Estornar pagamento
async function refundPayment(transactionId, amount = null) {
  console.log('↩️ Estornando pagamento...');
  
  try {
    const refund = await apiRequest(`/payments/refund/${transactionId}`, {
      method: 'POST',
      body: JSON.stringify({
        amount: amount
      })
    });

    console.log('✅ Estorno processado:', refund.data.transactionId);
    return refund.data;
  } catch (error) {
    console.error('❌ Erro ao estornar pagamento:', error.message);
    throw error;
  }
}

// Exemplo 8: Buscar métodos de pagamento
async function getPaymentMethods() {
  console.log('💳 Buscando métodos de pagamento...');
  
  try {
    const methods = await apiRequest('/payments/methods');
    console.log('✅ Métodos disponíveis:');
    
    methods.data.forEach(method => {
      console.log(`  - ${method.name} (${method.type}): ${method.description}`);
    });
    
    return methods.data;
  } catch (error) {
    console.error('❌ Erro ao buscar métodos:', error.message);
    throw error;
  }
}

// Exemplo 9: Verificar saúde do sistema
async function checkSystemHealth() {
  console.log('🏥 Verificando saúde do sistema...');
  
  try {
    const health = await apiRequest('/monitoring/health');
    console.log('✅ Sistema:', health.data.healthy ? 'Saudável' : 'Com problemas');
    
    if (health.data.issues.length > 0) {
      console.log('⚠️ Problemas encontrados:');
      health.data.issues.forEach(issue => {
        console.log(`  - ${issue}`);
      });
    }
    
    return health.data;
  } catch (error) {
    console.error('❌ Erro ao verificar saúde:', error.message);
    throw error;
  }
}

// Exemplo 10: Obter métricas do sistema
async function getSystemMetrics() {
  console.log('📊 Obtendo métricas do sistema...');
  
  try {
    const metrics = await apiRequest('/monitoring/metrics');
    console.log('✅ Métricas do sistema:');
    console.log(`  - Total de transações: ${metrics.data.totalTransactions}`);
    console.log(`  - Transações aprovadas: ${metrics.data.approvedTransactions}`);
    console.log(`  - Volume total: R$ ${metrics.data.totalVolume.toFixed(2)}`);
    console.log(`  - Clientes ativos: ${metrics.data.activeCustomers}`);
    
    return metrics.data;
  } catch (error) {
    console.error('❌ Erro ao obter métricas:', error.message);
    throw error;
  }
}

// Exemplo completo: Fluxo de pagamento
async function completePaymentFlow() {
  console.log('🚀 Iniciando fluxo completo de pagamento...\n');
  
  try {
    // 1. Verificar saúde do sistema
    await checkSystemHealth();
    console.log('');
    
    // 2. Buscar métodos de pagamento
    await getPaymentMethods();
    console.log('');
    
    // 3. Criar cliente
    const customerId = await createCustomer();
    console.log('');
    
    // 4. Processar diferentes tipos de pagamento
    const creditCardTxId = await processCreditCardPayment(customerId);
    console.log('');
    
    const pixTxId = await processPixPayment(customerId);
    console.log('');
    
    const boletoTxId = await processBoletoPayment(customerId);
    console.log('');
    
    // 5. Buscar transações
    await getTransaction(creditCardTxId);
    console.log('');
    
    await getCustomerTransactions(customerId);
    console.log('');
    
    // 6. Estornar um pagamento
    await refundPayment(creditCardTxId, 50.25);
    console.log('');
    
    // 7. Obter métricas finais
    await getSystemMetrics();
    console.log('');
    
    console.log('✅ Fluxo completo executado com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro no fluxo completo:', error.message);
  }
}

// Executar exemplos
if (typeof window === 'undefined') {
  // Node.js
  completePaymentFlow();
} else {
  // Browser
  console.log('Exemplos de uso da API Payment Gateway');
  console.log('Execute as funções individualmente no console do navegador');
  
  // Disponibilizar funções globalmente
  window.PaymentGatewayAPI = {
    createCustomer,
    processCreditCardPayment,
    processPixPayment,
    processBoletoPayment,
    getTransaction,
    getCustomerTransactions,
    refundPayment,
    getPaymentMethods,
    checkSystemHealth,
    getSystemMetrics,
    completePaymentFlow
  };
}
#!/bin/bash

# Script de configuração do Payment Gateway
echo "🚀 Configurando Payment Gateway..."

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Por favor, instale Node.js 18+ primeiro."
    exit 1
fi

# Verificar versão do Node.js
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js versão 18+ é necessária. Versão atual: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) encontrado"

# Verificar se MongoDB está instalado
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB não encontrado. Instalando via Docker..."
    
    # Verificar se Docker está instalado
    if ! command -v docker &> /dev/null; then
        echo "❌ Docker não encontrado. Por favor, instale Docker primeiro."
        exit 1
    fi
    
    echo "🐳 Iniciando MongoDB via Docker..."
    docker run -d --name payment-gateway-mongodb -p 27017:27017 mongo:5.0
    sleep 10
else
    echo "✅ MongoDB encontrado"
fi

# Instalar dependências
echo "📦 Instalando dependências..."
npm install

# Criar diretório de logs
echo "📁 Criando diretório de logs..."
mkdir -p logs

# Copiar arquivo de ambiente se não existir
if [ ! -f .env ]; then
    echo "📝 Criando arquivo .env..."
    cp .env.example .env
    echo "⚠️  Por favor, edite o arquivo .env com suas configurações"
fi

# Compilar TypeScript
echo "🔨 Compilando TypeScript..."
npm run build

echo "✅ Configuração concluída!"
echo ""
echo "Para iniciar o servidor:"
echo "  npm run dev    # Desenvolvimento"
echo "  npm start      # Produção"
echo ""
echo "Para usar Docker:"
echo "  docker-compose up -d"
echo ""
echo "Dashboard disponível em: http://localhost:3000"
echo "API disponível em: http://localhost:3000/api"
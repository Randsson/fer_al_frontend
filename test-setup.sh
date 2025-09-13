#!/bin/bash

echo "🧪 TESTANDO SETUP DO FER AL FRONTEND"
echo "===================================="
echo ""

# Verificar se as dependências estão instaladas
echo "1️⃣ Verificando dependências..."
if [ -d "node_modules" ]; then
    echo "✅ node_modules encontrado"
else
    echo "❌ node_modules não encontrado. Execute: npm install"
    exit 1
fi

# Verificar arquivos principais
echo ""
echo "2️⃣ Verificando arquivos principais..."

FILES=(
    "src/App.tsx"
    "src/index.tsx"
    "src/contexts/AuthContext.tsx"
    "src/services/api.ts"
    "src/components/Layout/Header.tsx"
    "src/pages/Home/HomePage.tsx"
    "tailwind.config.js"
)

for file in "${FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file"
    else
        echo "❌ $file não encontrado"
    fi
done

# Verificar se o build funciona
echo ""
echo "3️⃣ Testando build..."
if npm run build > /dev/null 2>&1; then
    echo "✅ Build executado com sucesso"
    rm -rf build
else
    echo "❌ Erro no build"
fi

# Verificar TypeScript
echo ""
echo "4️⃣ Verificando TypeScript..."
if npx tsc --noEmit > /dev/null 2>&1; then
    echo "✅ TypeScript sem erros"
else
    echo "⚠️ Avisos/erros no TypeScript"
fi

echo ""
echo "🎉 VERIFICAÇÃO CONCLUÍDA!"
echo ""
echo "📋 PRÓXIMOS PASSOS:"
echo "   1. Certifique-se que a API Rails está rodando na porta 3000"
echo "   2. Execute: npm start"
echo "   3. Acesse: http://localhost:3001"
echo "   4. Teste o login com: maria@organizadora.com / organizador123"
echo ""
echo "🔗 FUNCIONALIDADES DISPONÍVEIS:"
echo "   ✅ Página inicial com eventos em destaque"
echo "   ✅ Listagem de eventos com filtros"
echo "   ✅ Detalhes de eventos"
echo "   ✅ Sistema de login/registro"
echo "   ✅ Perfil do usuário"
echo "   ✅ Design responsivo"
echo "   ✅ Integração completa com API"


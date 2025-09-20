# Fer Al Frontend

Interface web moderna para a plataforma Fer Al - conectando organizadores e visitantes de feirinhas em Alagoas.

## 🚀 Tecnologias

- **React 18** com TypeScript
- **Tailwind CSS** para estilização
- **React Router** para navegação
- **Axios** para requisições HTTP
- **React Hook Form** para formulários
- **React Toastify** para notificações
- **Heroicons** para ícones
- **date-fns** para manipulação de datas

## 📦 Instalação

### Pré-requisitos
- **Node.js 18+**
- **npm** ou **yarn**
- **Fer Al API** rodando na porta 3000

### 1. Clone o repositório
```bash
git clone <repository-url>
cd fer-al-frontend
```

### 2. Instale as dependências
```bash
npm install
# ou
yarn install
```

### 3. Configure as variáveis de ambiente
```bash
# Criar arquivo .env (se não existir)
cp .env.example .env

# Configurar URL da API
echo "REACT_APP_API_URL=http://localhost:3000" >> .env
```

### 4. Certifique-se de que a API está rodando
```bash
# No diretório da API Rails
cd ../fer_al_api
rails server -p 3000
```

### 5. Inicie o frontend
```bash
# No diretório do frontend
npm start
# ou
yarn start
```

A aplicação estará disponível em `http://localhost:3001`

## 🚀 Executando o Projeto Completo

### Opção 1: Terminais Separados
```bash
# Terminal 1 - Backend API
cd fer_al_api
rails server -p 3000

# Terminal 2 - Frontend
cd fer-al-frontend
npm start
```

### Opção 2: Script Automatizado
```bash
# Criar script de execução (se não existir)
# No diretório raiz do projeto
./start-dev.sh
```

### Verificação
- **Backend**: http://localhost:3000/api/v1/events
- **Frontend**: http://localhost:3001
- **API Health**: http://localhost:3000/api/v1/health

## 🛠️ Scripts Disponíveis

```bash
# Desenvolvimento
npm start          # Inicia servidor de desenvolvimento
npm run dev        # Alias para npm start

# Build
npm run build      # Gera build de produção
npm run preview    # Preview do build de produção

# Testes
npm test           # Executa testes
npm run test:watch # Executa testes em modo watch

# Linting e Formatação
npm run lint       # Executa ESLint
npm run lint:fix   # Corrige problemas do ESLint
npm run format     # Formata código com Prettier

# Análise
npm run analyze    # Analisa bundle size
```

## 🏗️ Estrutura do Projeto

```
src/
├── components/           # Componentes reutilizáveis
│   ├── Auth/            # Componentes de autenticação
│   ├── Events/          # Componentes relacionados a eventos
│   ├── Layout/          # Layout e navegação
│   └── UI/              # Componentes de interface
├── contexts/            # Context providers (Auth, etc.)
├── hooks/               # Custom hooks
├── pages/               # Páginas da aplicação
│   ├── Auth/           # Páginas de autenticação
│   ├── Events/         # Páginas de eventos
│   ├── Home/           # Página inicial
│   └── Profile/        # Páginas de perfil
├── services/           # Serviços e API clients
├── types/              # Definições TypeScript
├── utils/              # Utilitários e helpers
└── config/             # Configurações da aplicação
```

## 🎨 Funcionalidades

### ✅ Implementadas

#### 🔐 Autenticação
- **Login e registro** com validação completa
- **Proteção de rotas** baseada em roles
- **Gerenciamento de perfil** com estatísticas
- **Logout seguro** com limpeza de tokens

#### 📅 Eventos
- **Listagem completa** com filtros e busca
- **Detalhes de eventos** com informações completas
- **Criação de eventos** (organizadores)
- **Edição de eventos** (organizadores)
- **Upload de imagens** para eventos
- **Sistema de interesse** com toggle
- **Eventos em destaque** e próximos
- **Busca avançada** por categoria, localização

#### 🏷️ Categorias
- **Visualização pública** de categorias
- **CRUD completo** para administradores
- **Cores e ícones** personalizados
- **Preview em tempo real** na criação/edição

#### ⭐ Avaliações
- **Sistema de reviews** completo
- **Formulário de avaliação** com validação
- **Listagem de avaliações** por evento
- **Edição/exclusão** de avaliações próprias

#### 🔔 Notificações
- **Lista de notificações** do usuário
- **Marcar como lida** individualmente
- **Indicadores visuais** de novas notificações

#### 🎯 Interesses
- **Página "Meus Interesses"** com eventos marcados
- **Botão de interesse** em eventos e cards
- **Contagem de interessados** nos eventos
- **Sincronização em tempo real**

#### 👤 Perfil e Estatísticas
- **Dashboard pessoal** com estatísticas
- **Meus eventos** (organizadores)
- **Minhas avaliações** 
- **Eventos de interesse**
- **Edição de perfil** completa

#### 🎨 Interface
- **Design responsivo** para mobile e desktop
- **Navegação intuitiva** com header dinâmico
- **Notificações toast** para feedback
- **Loading states** e tratamento de erros
- **Componentes reutilizáveis** bem estruturados

### 🚧 Futuras Implementações

- **Mapa interativo** para visualização de eventos
- **Notificações em tempo real** (WebSocket)
- **Sistema de mensagens** entre usuários
- **Relatórios e analytics** para organizadores
- **Sistema de favoritos** avançado
- **Integração com redes sociais**

## 🔗 Integração com API

A aplicação se integra com a API Rails do Fer Al através de:

- **Endpoints REST** para todas as operações
- **Autenticação JWT** com tokens seguros
- **Interceptors Axios** para tratamento automático de erros
- **Context API** para gerenciamento de estado global

### Configuração da API

Certifique-se de que a API Rails esteja rodando na porta 3000:

```bash
# No diretório da API Rails
rails server -p 3000
```

## 📱 Design System

### Cores Primárias
- **Primary**: Tons de laranja (#f3760b)
- **Secondary**: Tons de verde (#22c55e)
- **Gray**: Escala de cinzas para textos e backgrounds

### Componentes Reutilizáveis
- **Buttons**: `.btn-primary`, `.btn-secondary`, `.btn-outline`
- **Forms**: `.input-field` com validação integrada
- **Cards**: `.card`, `.card-hover` para eventos
- **Loading**: Spinner com diferentes tamanhos

## 🌐 Deploy

### Build de Produção

```bash
npm run build
```

### Deploy com Netlify/Vercel

1. Conecte seu repositório
2. Configure as variáveis de ambiente:
   - `REACT_APP_API_URL`: URL da API em produção
3. O deploy será automático a cada push

### Deploy com Docker

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 🧪 Testes

```bash
# Executar todos os testes
npm test

# Testes com coverage
npm run test:coverage

# Testes E2E (se configurado)
npm run test:e2e
```

## 📊 Performance

- **Code Splitting** automático por rotas
- **Lazy Loading** de componentes pesados
- **Otimização de imagens** com loading lazy
- **Bundle Analyzer** para análise de tamanho

## 🔒 Segurança

- **Sanitização** de inputs do usuário
- **Validação** client-side e server-side
- **Headers de segurança** configurados
- **JWT tokens** com expiração automática

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Suporte

- **Email**: suporte@feral.com
- **Documentação**: [docs.feral.com](https://docs.feral.com)
- **Issues**: Use o GitHub Issues para reportar bugs

---

**Fer Al Frontend** - Conectando pessoas através da cultura local! 🎪✨
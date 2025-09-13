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

```bash
# Clone o repositório
git clone <repository-url>
cd fer-al-frontend

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas configurações

# Inicie o servidor de desenvolvimento
npm start
```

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

- **Autenticação completa** (login, registro, perfil)
- **Listagem de eventos** com filtros e busca
- **Detalhes de eventos** com informações completas
- **Sistema de categorias** com cores e ícones
- **Interface responsiva** para mobile e desktop
- **Navegação intuitiva** com header e footer
- **Notificações toast** para feedback do usuário
- **Formulários validados** com React Hook Form
- **Loading states** e tratamento de erros

### 🚧 Em Desenvolvimento

- **Mapa interativo** para visualização de eventos
- **Sistema de avaliações** e comentários
- **Criação/edição de eventos** (organizadores)
- **Notificações em tempo real**
- **Sistema de interesse** em eventos
- **Área administrativa**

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
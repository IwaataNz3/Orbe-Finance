# Orbe Finance 

**Orbe Finance** é um painel financeiro premium, projetado para revolucionar o controle de receitas e despesas pessoais. Construído com tecnologias web modernas e uma interface com glassmorphism, o projeto foi desenvolvido com foco em alta performance, privacidade do usuário e inteligência de dados.

---

## 🚀 Principais Funcionalidades

- **Dashboard Inteligente (Orbe Insights):** Análise preditiva do fluxo de caixa e impacto futuro das suas assinaturas (Spotify, Netflix, etc).
- **Controle de Orçamentos (Budget):** Defina tetos de gastos por categoria e acompanhe as barras de progresso ao longo do mês.
- **Privacidade Instantânea:** Esconda todos os seus saldos monetários para usar o aplicativo em locais públicos.
- **Design Glassmorphism:** Modo Claro e Escuro totalmente nativos com desfoque de fundo e interações suaves.
- **App Instalável (PWA):** Instale o Orbe no seu celular (iOS/Android) para uma experiência de aplicativo nativo e em tela cheia.
- **Exportação de Dados:** Gere relatórios ricos em gráficos anuais e exporte-os para `.csv` a qualquer momento.

---

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React.js** + **Vite**
- CSS Vanilla (com variáveis globais, design tokens e CSS Modules)
- **Recharts** (Gráficos)
- **Lucide-react** (Ícones)
- **Vite PWA Plugin**

### Backend
- **Python** + **FastAPI** (Alta performance e rotas assíncronas)
- **SQLAlchemy** + **Alembic** (ORM e Controle de Migrações de Banco)
- **Supabase (PostgreSQL)** (Banco de Dados Escalável em Nuvem)
- **Passlib & JWT** (Criptografia de Senhas e Tokens de Autenticação)

---

## 🌐 Planejamento de Deploy

A arquitetura do projeto foi desenvolvida tendo em mente os padrões de mercado para deploy Serverless:
1. **Frontend:** Feito para ser hospedado gratuitamente no **Vercel** (`vercel.com`).
2. **Backend:** Idealizado para serviços Web Service baseados em Python, como o **Render** (`render.com`) ou **Railway**.
3. **Banco de Dados:** Atualmente utilizando o banco **Supabase** (PostgreSQL) para armazenamento remoto.


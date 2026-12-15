# Universo Literário — Livraria Online

E aí! Bem-vindo ao repositório do **Universo Literário**, uma livraria full-stack feita com **Angular** no front-end e **NestJS + MongoDB Atlas** no back-end.

A ideia aqui é ter uma loja completa e segura de verdade: login com **JWT em cookies HttpOnly** (o navegador cuida do token sem expor no JavaScript), separação entre conta de **usuário comum (`leitor`)** e **administrador (`admin`)**, **baixa automática de estoque** quando um pedido é fechado (e estorno se cancelar) e **upload seguro de capas** direto no painel admin.

---

## Como o projeto funciona por baixo dos panos (Arquitetura)

```mermaid
flowchart LR
  U["Front-end (Angular)"] -->|Requisições HTTP + Cookies| API["Back-end (NestJS)"]
  U -->|Busca de endereço| CEP["ViaCEP"]
  API -->|Salva e lê dados| DB[("MongoDB Atlas")]
  API -->|Salva imagens das capas| FS["Pasta /uploads/capas"]
```

- **Front-end (`src/`):** feito em **Angular** usando *Standalone Components* (componentes independentes), *Signals* (para atualizar sacola e favoritos em tempo real), formulários reativos e *Guards* (barreiras que impedem quem não tem permissão de abrir certas telas).
- **Back-end (`backend/src/`):** feito em **NestJS**, organizado em módulos (`auth`, `livros`, `favoritos`, `pedidos`, `health`). Conta com validação automática dos dados recebidos (DTOs), proteção de cabeçalhos (`helmet`), limite de requisições (`throttler`), controle de acesso por perfil (`RolesGuard`) e documentação automática no **Swagger**.
- **Banco de Dados:** **MongoDB Atlas** (`projeto_livraria`), conectado via **Mongoose**.

---

## Como rodar na sua máquina (Passo a passo)

### O que você precisa ter instalado
- **Node.js** (versão 20 ou superior) e **npm**.
- O arquivo `backend/.env` com a string de conexão do MongoDB Atlas e os segredos do JWT (peça para a equipe caso ainda não tenha).

### 1. Instalar as dependências
```bash
# Na raiz do projeto (Front-end)
npm install

# Na pasta do Back-end
cd backend
npm install
```

### 2. Subir o Back-end
```bash
cd backend
npm run start:dev
```
- A API vai responder em: `http://localhost:3000/api/v1`
- O Swagger (para testar as rotas) fica em: `http://localhost:3000/api/docs`

> *Dica:* se o banco estiver vazio, rode `npm run seed` dentro de `backend/` para carregar os 19 livros iniciais.

### 3. Subir o Front-end
Em outro terminal, na raiz do projeto:
```bash
npm start
```
- O site abre em: `http://localhost:4200`

### 4. Conferir testes e build
```bash
# Back-end (testes unitários + compilação)
cd backend
npm test
npm run build

# Front-end (na raiz)
npm run build
```

---

## Mapa de Links e Rotas (o que cada tela faz)

### Área Pública (qualquer visitante)
| Rota | Para que serve |
| --- | --- |
| `/` | Página inicial com a vitrine e apresentação da livraria |
| `/comprar` | Catálogo completo de livros (funciona até offline com catálogo local), com busca, filtro por gênero, favoritos e sacola |
| `/sobre-nos` | Um pouco sobre o projeto Universo Literário |
| `/login` | Tela para entrar na conta ou criar um cadastro novo (todo cadastro novo nasce como `leitor`) |

### Conta de Usuário (`leitor`)
Precisa estar logado (`authGuard`) — exigido apenas na hora de comprar ou acessar sua conta:
| Rota | Para que serve |
| --- | --- |
| `/checkout` | Finalização da compra: preenche o endereço automático pelo CEP (ViaCEP) e já desconta o estoque no banco |
| `/pedidos` | Histórico de pedidos do usuário logado, com status de cada compra |
| `/perfil` | Dados da conta conectada e tela para trocar a senha com segurança (`/alterar-senha` também redireciona para cá) |

### Conta de Administrador (`admin`)
Tem acesso a tudo que o usuário vê, mais a área restrita (`adminGuard` + `RolesGuard`):
| Rota | Para que serve |
| --- | --- |
| `/admin/livros` | **Painel Administrativo** completo: indicadores rápidos (KPIs), cadastro/edição/remoção de livros com **upload de foto da capa** e gestão de pedidos de todos os clientes (mudar status e estornar estoque automaticamente ao cancelar) |

### Links úteis do Back-end
| Endereço | Para que serve |
| --- | --- |
| `http://localhost:3000/api/v1/health` | Checagem rápida para ver se a API e o MongoDB estão no ar |
| `http://localhost:3000/api/docs` | Documentação interativa (Swagger) com todos os endpoints da API |
| `http://localhost:3000/uploads/capas/<arquivo>` | Endereço onde ficam acessíveis as capas enviadas pelo Painel Admin |

# Universo Literário

Aplicação full-stack de livraria desenvolvida com **Angular** (front-end) e **NestJS + MongoDB Atlas** (back-end).

## Arquitetura

- **Front-end (`src/`):** Angular standalone components, Signals (`CarrinhoFacade`, `FavoritosFacade`), Reactive/Template forms, ViaCEP e integração HTTP via interceptor (`authInterceptor`) com envio de credenciais (`withCredentials`).
- **Back-end (`backend/`):** NestJS modular (`auth`, `livros`, `favoritos`, `pedidos`, `health`), Mongoose, validação de DTOs (`class-validator`), documentação Swagger (`/api/docs`) e testes unitários com Jest.

## Funcionalidades e Segurança

- **Autenticação real (JWT + Cookies HttpOnly):** cadastro (`/auth/register`), login (`/auth/login`), renovação automática de sessão (`/auth/refresh`), logout (`/auth/logout`) e alteração de senha (`/auth/alterar-senha`) com rotação de tokens e hash `bcryptjs`.
- **Controle de acesso (RBAC):**
  - Rotas de cliente (`/comprar`, `/checkout`, `/pedidos`, `/alterar-senha`) protegidas por `authGuard` / `JwtAuthGuard`.
  - Gestão do catálogo (`/admin/livros` e `POST/PATCH/DELETE /api/v1/livros`) restrita a usuários com perfil `admin` via `adminGuard` e `RolesGuard`.
- **Catálogo, Sacola e Favoritos:** listagem paginada do MongoDB, busca, sacola persistente com Signals e favoritos sincronizados com a API.
- **Checkout e Pedidos:** preenchimento automático de endereço via ViaCEP, criação de pedidos com validação de estoque no back-end e histórico em `/pedidos`.

## Como rodar localmente

### 1. Back-end
```bash
cd backend
npm install
# Crie o arquivo backend/.env com as variáveis de ambiente do projeto
npm run start:dev
```
- API disponível em `http://localhost:3000/api/v1`
- Swagger disponível em `http://localhost:3000/api/docs`
- Para popular os 19 livros iniciais (apenas se o banco estiver vazio): `npm run seed`

### 2. Front-end
```bash
npm install
npm start
```
- Aplicação disponível em `http://localhost:4200`

## Testes e Build

- **Back-end:** `cd backend && npm test && npm run build`
- **Front-end:** `npm run build`

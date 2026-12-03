# Próximos Passos — Universo Literário

## Já concluído
- [x] Estrutura do back-end NestJS + Mongoose + JWT/Cookies + Swagger + Testes
- [x] Integração Front-end ↔ Back-end (`AuthService`, `LivrosService`, `PedidosService`, `FavoritosFacade` e `authInterceptor`)
- [x] Configuração do `backend/.env` com a connection string do MongoDB Atlas (`projeto_livraria`)
- [x] Liberação de IP (`0.0.0.0/0`) no MongoDB Atlas
- [x] Criação do script de seed dos 19 livros (`backend/src/database/seed-livros.ts` / `npm run seed`)

## O que falta fazer
1. **Popular o banco de dados (em rede com porta 27017 liberada):**
   ```bash
   cd backend
   npm run seed
   ```
2. **Testar ponta a ponta (Front + Back + MongoDB):**
   - Rodar o back-end (`cd backend && npm run start:dev`) e o front-end (`ng serve`).
   - Testar: criar conta → login → favoritar livro → adicionar à sacola → finalizar checkout → conferir em `/pedidos`.
3. **(Opcional) Criar tela Admin (`/admin/livros`) no Front-end:**
   - Permitir cadastrar, editar e remover livros direto pelo site consumindo `POST/PATCH/DELETE /api/v1/livros`.
4. **Deploy na Vercel:**
   - Subir a pasta `backend/` na Vercel e configurar as variáveis do `backend/.env` no painel (incluindo `CORS_ORIGIN` com a URL do front-end).
   - Atualizar `apiUrl` em `src/environments/environment.prod.ts` com a URL do back-end publicado e subir o front-end.
5. **Documentação e Git:**
   - Atualizar `RESUMO.md` com o fluxo real integrado e fazer `git add` / `git commit` / `git push`.

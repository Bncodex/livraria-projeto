# Próximos Passos — Universo Literário

## Já concluído
- [x] Estrutura do back-end NestJS + Mongoose + JWT/Cookies + Swagger + Testes
- [x] Integração Front-end ↔ Back-end (`AuthService`, `LivrosService`, `PedidosService`, `FavoritosFacade` e `authInterceptor`)
- [x] Configuração do `backend/.env` com a connection string do MongoDB Atlas (`projeto_livraria`)
- [x] Liberação de IP (`0.0.0.0/0`) no MongoDB Atlas
- [x] Criação do script de seed dos 19 livros (`backend/src/database/seed-livros.ts` / `npm run seed`)
- [x] Banco de dados populado no MongoDB Atlas (`projeto_livraria.livros` com os 19 livros)
- [x] Back-end testado localmente (`http://localhost:3000/api/v1/livros` retornando os 19 livros do Atlas)

## O que falta fazer
1. **Testar ponta a ponta (Front + Back + MongoDB):**
   - Rodar o back-end (`cd backend && npm run start:dev`) e o front-end (`ng serve`) em terminais separados.
   - Testar: criar conta → login → favoritar livro → adicionar à sacola → finalizar checkout → conferir em `/pedidos` (e conferir `usuarios`/`pedidos` no MongoDB Atlas).
   - *(Dica: em redes que bloqueiam a porta `27017`, usar dados móveis/roteador do celular para conectar ao Atlas.)*
2. **(Opcional) Criar tela Admin (`/admin/livros`) no Front-end:**
   - Permitir cadastrar, editar e remover livros direto pelo site consumindo `POST/PATCH/DELETE /api/v1/livros`.
3. **Deploy na Vercel:**
   - Subir a pasta `backend/` na Vercel e configurar as variáveis do `backend/.env` no painel (incluindo `CORS_ORIGIN` com a URL do front-end).
   - Atualizar `apiUrl` em `src/environments/environment.prod.ts` com a URL do back-end publicado e subir o front-end.
4. **Limpeza, Documentação e Git:**
   - Remover ou ignorar `atlas-credentials.env` (não utilizado pelo projeto).
   - Atualizar `RESUMO.md` com o fluxo real integrado e fazer `git add` / `git commit` / `git push`.

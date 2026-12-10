# Status do Projeto — Universo Literário

## Concluído
- [x] Back-end NestJS + Mongoose + JWT/Cookies HttpOnly + Swagger + Testes Jest
- [x] Integração Front-end ↔ Back-end (`AuthService`, `LivrosService`, `PedidosService`, `FavoritosFacade`, `authInterceptor`)
- [x] MongoDB Atlas configurado (`projeto_livraria`) com IP liberado (`0.0.0.0/0`) e seed dos 19 livros
- [x] Controle de acesso por perfil (`adminGuard` no front-end e `@Roles(PerfilUsuario.ADMIN)` + `RolesGuard` no back-end)
- [x] Tela e endpoint de alteração de senha (`/alterar-senha` e `PATCH /api/v1/auth/alterar-senha`) com rotação de tokens
- [x] Higiene do Git (`.gitignore` protegendo `.env` e `antigravity-skills/`) e tipagem estrita TypeScript
- [x] Documentação atualizada em `RESUMO.md`

## Uso em equipe (execução local)
1. Fazer `git pull` do repositório.
2. Receber o arquivo `backend/.env` no privado e salvá-lo na pasta `backend/`.
3. Rodar `npm install` na raiz e em `backend/`.
4. Iniciar o back-end (`cd backend && npm run start:dev`) e o front-end (`npm start`).

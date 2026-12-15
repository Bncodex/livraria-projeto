# Status do Projeto — Universo Literário

## Concluído
- [x] Back-end NestJS + Mongoose + JWT/Cookies HttpOnly + Swagger + Testes Jest
- [x] Integração Front-end ↔ Back-end (`AuthService`, `LivrosService`, `PedidosService`, `FavoritosFacade`, `authInterceptor`)
- [x] MongoDB Atlas configurado (`projeto_livraria`) com IP liberado (`0.0.0.0/0`) e seed dos 19 livros
- [x] Controle de acesso por perfil (`adminGuard` no front-end e `@Roles(PerfilUsuario.ADMIN)` + `RolesGuard` no back-end)
- [x] Cadastro de novos usuários fixado como perfil `leitor` (`PerfilUsuario.LEITOR`) sem privilégios administrativos
- [x] Tela e endpoint de alteração de senha (`/alterar-senha` → `/perfil` e `PATCH /api/v1/auth/alterar-senha`) com rotação de tokens
- [x] Painel Administrativo (`/admin/livros`) com UI/UX renovada, KPIs, gestão do catálogo público de livros (com pré-visualização da capa) e gestão de pedidos de clientes (`GET /api/v1/pedidos/admin/todos` e `PATCH /api/v1/pedidos/:id/status` restrito a admin)
- [x] Script seguro para criação de conta ADMIN (`backend/src/database/seed-admin.ts` / `npm run seed:admin`)
- [x] Higiene do Git (`.gitignore` protegendo `.env` e `antigravity-skills/`) e tipagem estrita TypeScript
- [x] Documentação atualizada em `RESUMO.md` e `README.md`
- [x] Conta ADMIN criada no MongoDB Atlas
- [x] Baixa automática de estoque no `PedidosService.create` (com atualização atômica, rollback e estorno ao cancelar)
- [x] Upload seguro de imagem de capa (`POST /api/v1/livros/capa`) integrado ao Painel Admin

## Próximos passos
- [ ] **Trocar a senha do ADMIN** em `/perfil` após o primeiro login (caso ainda não tenha feito).
- [ ] **Criar `backend/.env.example`** com o modelo das variáveis de ambiente.
- [ ] **Deploy em produção** (configurar `environment.prod.ts`, CORS/cookies, storage externo para capas se serverless e hospedagem).

## Uso em equipe (execução local)
1. Fazer `git pull` do repositório.
2. Receber o arquivo `backend/.env` no privado e salvá-lo na pasta `backend/`.
3. Rodar `npm install` na raiz e em `backend/`.
4. Iniciar o back-end (`cd backend && npm run start:dev`) e o front-end (`npm start`).

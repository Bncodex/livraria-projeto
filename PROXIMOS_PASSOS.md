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
- [x] Documentação atualizada em `RESUMO.md`

## Próximos passos
- [ ] **Criar a conta ADMIN no MongoDB Atlas** (em uma rede com porta `27017` liberada):
  ```bash
  cd backend
  npm run seed:admin -- Bern1822@outlook.com <SUA_SENHA> "Bernardo (Admin)"
  ```
- [ ] **Trocar a senha do ADMIN** em `/perfil` após o primeiro login.
- [ ] **Baixa automática de estoque** no `PedidosService.create` ao confirmar um pedido.
- [ ] **Upload de imagem de capa** (ex: Cloudinary/S3) no cadastro de livros do Painel Admin.
- [ ] **Atualizar `README.md`** com a documentação completa do projeto e criar `backend/.env.example`.
- [ ] **Deploy em produção** (configurar `environment.prod.ts`, CORS/cookies e hospedagem).

## Uso em equipe (execução local)
1. Fazer `git pull` do repositório.
2. Receber o arquivo `backend/.env` no privado e salvá-lo na pasta `backend/`.
3. Rodar `npm install` na raiz e em `backend/`.
4. Iniciar o back-end (`cd backend && npm run start:dev`) e o front-end (`npm start`).

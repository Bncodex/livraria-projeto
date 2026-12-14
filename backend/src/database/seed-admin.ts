import * as fs from 'fs';
import * as path from 'path';
import * as bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { PerfilUsuario, Usuario, UsuarioSchema } from '../modules/auth/schemas/usuario.schema';

function carregarEnv(): void {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;

  const linhas = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const linha of linhas) {
    const limpa = linha.trim();
    if (!limpa || limpa.startsWith('#')) continue;
    const idx = limpa.indexOf('=');
    if (idx === -1) continue;
    const chave = limpa.slice(0, idx).trim();
    const valor = limpa.slice(idx + 1).trim();
    if (chave && !(chave in process.env)) {
      process.env[chave] = valor;
    }
  }
}

async function seedAdmin(): Promise<void> {
  carregarEnv();

  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || 'projeto_livraria';
  const email = (process.env.ADMIN_EMAIL || process.argv[2] || '').trim().toLowerCase();
  const senha = process.env.ADMIN_PASSWORD || process.argv[3] || '';
  const nome = (process.env.ADMIN_NOME || process.argv[4] || 'Administrador').trim();

  if (!uri) {
    console.error('Erro: MONGODB_URI não configurada em backend/.env.');
    process.exit(1);
  }

  if (!email || !senha) {
    console.error(
      'Uso: npm run seed:admin -- <email> <senha> [nome] (ou defina ADMIN_EMAIL e ADMIN_PASSWORD).',
    );
    process.exit(1);
  }

  await mongoose.connect(uri, { dbName });
  const UsuarioModel = mongoose.model(Usuario.name, UsuarioSchema);
  const senhaHash = await bcrypt.hash(senha, 10);

  await UsuarioModel.findOneAndUpdate(
    { email },
    {
      $set: {
        nome,
        email,
        senhaHash,
        perfil: PerfilUsuario.ADMIN,
        ativo: true,
      },
    },
    { upsert: true, new: true },
  );

  console.log(`Conta ADMIN garantida com sucesso para: ${email}`);
  await mongoose.disconnect();
}

seedAdmin().catch((err) => {
  console.error('Falha ao criar conta ADMIN:', err);
  process.exit(1);
});

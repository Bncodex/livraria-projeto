import * as fs from 'fs';
import * as path from 'path';
import mongoose from 'mongoose';
import { Livro, LivroSchema } from '../modules/livros/schemas/livro.schema';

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

const LIVROS_INICIAIS = [
  {
    titulo: '1984',
    autor: 'George Orwell',
    preco: 39.9,
    imagem: '/images/1984.jpeg',
    genero: 'Distopia clássica',
    sinopse:
      'Em uma sociedade vigiada pelo Grande Irmão, Winston Smith começa a questionar as verdades impostas pelo Estado e arrisca tudo em busca de liberdade.',
    estoque: 15,
    ativo: true,
  },
  {
    titulo: 'A Cinco Passos de Você',
    autor: 'Rachael Lippincott',
    preco: 42.9,
    imagem: '/images/acincopassosdevoce.jpeg',
    genero: 'Romance contemporâneo',
    sinopse:
      'Stella e Will vivem no mesmo hospital e se apaixonam, mas precisam manter distância para proteger a saúde um do outro.',
    estoque: 12,
    ativo: true,
  },
  {
    titulo: 'After',
    autor: 'Anna Todd',
    preco: 39.9,
    imagem: '/images/after.jpeg',
    genero: 'Romance jovem adulto',
    sinopse:
      'A vida organizada de Tessa muda ao conhecer Hardin, um rapaz intenso que a faz rever planos, certezas e sentimentos.',
    estoque: 10,
    ativo: true,
  },
  {
    titulo: 'A Hora da Estrela',
    autor: 'Clarice Lispector',
    preco: 34.9,
    imagem: '/images/ahoradaestrela.jpeg',
    genero: 'Literatura brasileira',
    sinopse:
      'Macabéa, uma jovem nordestina vivendo no Rio de Janeiro, revela com delicadeza e crueza a invisibilidade de tantas vidas.',
    estoque: 14,
    ativo: true,
  },
  {
    titulo: 'Alice no País das Maravilhas',
    autor: 'Lewis Carroll',
    preco: 29.9,
    imagem: '/images/alicenopaisdasmaravilhas.jpeg',
    genero: 'Fantasia clássica',
    sinopse:
      'Ao seguir um coelho apressado, Alice cai em um mundo fantástico de enigmas, criaturas excêntricas e regras às avessas.',
    estoque: 18,
    ativo: true,
  },
  {
    titulo: 'A Metamorfose',
    autor: 'Franz Kafka',
    preco: 27.9,
    imagem: '/images/ametamorfose.jpeg',
    genero: 'Ficção filosófica',
    sinopse:
      'Gregor Samsa acorda transformado em um inseto e vê sua relação com a família, o trabalho e a própria identidade se desfazer.',
    estoque: 16,
    ativo: true,
  },
  {
    titulo: 'Amor & Gelato',
    autor: 'Jenna Evans Welch',
    preco: 44.9,
    imagem: '/images/amoregelato.jpeg',
    genero: 'Romance jovem adulto',
    sinopse:
      'Na Toscana, Lina descobre segredos da mãe e encontra novas amizades, paisagens inesquecíveis e a possibilidade de um grande amor.',
    estoque: 11,
    ativo: true,
  },
  {
    titulo: 'As Crônicas de Nárnia',
    autor: 'C. S. Lewis',
    preco: 54.9,
    imagem: '/images/ascronicasdenarnia.jpeg',
    genero: 'Fantasia épica',
    sinopse:
      'Através de um guarda-roupa, crianças chegam a Nárnia, uma terra mágica ameaçada por um inverno sem fim.',
    estoque: 12,
    ativo: true,
  },
  {
    titulo: 'A Vida Secreta da Idade Média',
    autor: 'Elena Percivaldi',
    preco: 47.9,
    imagem: '/images/avidasecretadaidademedia.jpeg',
    genero: 'História',
    sinopse:
      'Uma viagem curiosa pelo cotidiano medieval, revelando hábitos, crenças e personagens além dos castelos e das batalhas.',
    estoque: 8,
    ativo: true,
  },
  {
    titulo: 'A Vontade de Sentido',
    autor: 'Viktor E. Frankl',
    preco: 36.9,
    imagem: '/images/avontadedesentido.jpeg',
    genero: 'Psicologia',
    sinopse:
      'Viktor Frankl apresenta reflexões sobre a busca humana por propósito e como o sentido pode orientar escolhas e superações.',
    estoque: 10,
    ativo: true,
  },
  {
    titulo: 'Diário de um Banana',
    autor: 'Jeff Kinney',
    preco: 32.9,
    imagem: '/images/diariodeumbananaaverdadenuaecrua.jpeg',
    genero: 'Infantojuvenil',
    sinopse:
      'Greg Heffley relata, com humor, os desafios e confusões de sobreviver à escola e à vida em família.',
    estoque: 20,
    ativo: true,
  },
  {
    titulo: 'Drácula',
    autor: 'Bram Stoker',
    preco: 31.9,
    imagem: '/images/dracula.jpeg',
    genero: 'Terror gótico',
    sinopse:
      'Cartas e diários acompanham a chegada do enigmático conde Drácula e a luta de seus perseguidores contra uma ameaça sombria.',
    estoque: 13,
    ativo: true,
  },
  {
    titulo: 'Eu e Esse Meu Coração',
    autor: 'C. C. Hunter',
    preco: 41.9,
    imagem: '/images/eueessemeucoracao.jpeg',
    genero: 'Romance jovem adulto',
    sinopse:
      'Leah recebe um transplante de coração e passa a lidar com memórias, mistérios e sentimentos que transformam sua vida.',
    estoque: 9,
    ativo: true,
  },
  {
    titulo: 'Harry Potter e as Relíquias da Morte',
    autor: 'J. K. Rowling',
    preco: 49.9,
    imagem: '/images/harrypotter.jpeg',
    genero: 'Fantasia',
    sinopse:
      'No confronto final contra Voldemort, Harry, Rony e Hermione procuram as Horcruxes e descobrem o peso das Relíquias da Morte.',
    estoque: 18,
    ativo: true,
  },
  {
    titulo: 'João e o Pé de Feijão',
    autor: 'Igor Barbosa',
    preco: 24.9,
    imagem: '/images/joaoeopedefeijao.jpeg',
    genero: 'Conto infantil',
    sinopse:
      'Um clássico conto de aventura em que João troca um bem precioso por feijões mágicos e encontra um mundo acima das nuvens.',
    estoque: 15,
    ativo: true,
  },
  {
    titulo: 'O Alienista',
    autor: 'Machado de Assis',
    preco: 26.9,
    imagem: '/images/oalienista.jpeg',
    genero: 'Literatura brasileira',
    sinopse:
      'Dr. Simão Bacamarte decide estudar a loucura em Itaguaí, levando a cidade a questionar quem realmente é são.',
    estoque: 16,
    ativo: true,
  },
  {
    titulo: 'O Pequeno Príncipe',
    autor: 'Antoine de Saint-Exupéry',
    preco: 25.9,
    imagem: '/images/opequenoprincipe.jpeg',
    genero: 'Fábula poética',
    sinopse:
      'Um piloto conhece um pequeno viajante de outro planeta e aprende, com ele, sobre amizade, cuidado e aquilo que é essencial.',
    estoque: 25,
    ativo: true,
  },
  {
    titulo: 'O Senhor dos Anéis',
    autor: 'J. R. R. Tolkien',
    preco: 59.9,
    imagem: '/images/osenhordosaneis.jpeg',
    genero: 'Fantasia épica',
    sinopse:
      'Frodo parte em uma jornada pela Terra-média para destruir um anel capaz de devolver o poder ao sombrio Sauron.',
    estoque: 14,
    ativo: true,
  },
  {
    titulo: 'Se Ele Estivesse Comigo',
    autor: 'Laura Nowlin',
    preco: 43.9,
    imagem: '/images/seeleestivesseaqui.jpeg',
    genero: 'Romance dramático',
    sinopse:
      'Outono revisita sua amizade com Finn e imagina os caminhos que poderiam ter seguido, entre afeto, escolhas e despedidas.',
    estoque: 11,
    ativo: true,
  },
];

async function seed(): Promise<void> {
  carregarEnv();

  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || 'projeto_livraria';

  if (!uri) {
    throw new Error('MONGODB_URI não encontrada no arquivo backend/.env.');
  }

  console.log(`Conectando ao MongoDB Atlas (banco: ${dbName})...`);
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 8000 });

  const LivroModel = mongoose.model(Livro.name, LivroSchema);

  const operacoes = LIVROS_INICIAIS.map((livro) => ({
    updateOne: {
      filter: { titulo: livro.titulo },
      update: { $setOnInsert: livro },
      upsert: true,
    },
  }));

  const resultado = await LivroModel.bulkWrite(operacoes);
  console.log(
    `Seed concluído! Inseridos: ${resultado.upsertedCount} | Já existentes: ${LIVROS_INICIAIS.length - resultado.upsertedCount}`,
  );

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Erro ao executar seed de livros:', err.message ?? err);
  process.exit(1);
});

/**
 * Carga inicial do banco: as 60 pistas de prisma/seed/pistas-iniciais.md e duas contas (admin e jogador).
 *
 * Datas, contadas a partir do dia em que o seed roda (fuso do jogo):
 *   - 30 pistas nos 30 dias anteriores: já publicadas, aparecem no arquivo;
 *   - 30 pistas de hoje em diante: a de hoje é a pista do dia, as outras ficam escondidas
 *     até a data chegar (a API só entrega publish_date <= hoje).
 * Cada dia recebe uma pista do nível do calendário do guia: segunda e terça nível 1,
 * quarta e quinta nível 2, sexta a domingo nível 3. Os números seguem a ordem das datas.
 *
 * O seed é seguro para rodar a cada subida: se já houver pistas, não mexe nelas.
 * SEED_RECRIAR=true apaga pistas e partidas e carrega tudo de novo (só em desenvolvimento).
 *
 * Contas: criadas só se o e-mail ainda não existir (a senha de uma conta existente nunca muda).
 *   SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD     (padrão: admin@criptica.local, senha aleatória)
 *   SEED_PLAYER_EMAIL / SEED_PLAYER_PASSWORD   (padrão: jogador@criptica.local, senha aleatória)
 * Senha aleatória é mostrada uma vez no terminal.
 *
 * Rodar: pnpm db:seed (a partir da raiz, com o Postgres de pé).
 */
import { randomBytes, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaClient, type Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { hoje, normalizar, pistaEntradaSchema, RESPOSTAS_DE_ENSINO } from '@criptica/shared';
import { lerPistas, type PistaSeed } from './seed/ler-pistas';

const prisma = new PrismaClient();
const DIAS_ANTES = 30;
const DIAS_DEPOIS = 30; // contando hoje
const BCRYPT_CUSTO = 12; // o mesmo da API (apps/api/src/auth/auth.constants.ts)
const AUTOR = 'Equipe';

function somarDias(data: string, dias: number): Date {
  const d = new Date(`${data}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Calendário do guia: seg/ter = 1, qua/qui = 2, sex/sáb/dom = 3. */
function nivelDoDia(data: Date): 1 | 2 | 3 {
  const dia = data.getUTCDay(); // 0 = domingo
  if (dia === 1 || dia === 2) return 1;
  if (dia === 3 || dia === 4) return 2;
  return 3;
}

/**
 * Uma pista por dia, na ordem do .md dentro de cada nível. Se um nível acabar antes,
 * o dia recebe uma pista do nível que mais sobrou (o .md tem 17/17/26, perto do que 60 dias pedem).
 */
function distribuir(pistas: PistaSeed[], datas: Date[]) {
  const filas = new Map<number, PistaSeed[]>(
    [1, 2, 3].map((n) => [n, pistas.filter((p) => p.difficulty === n)]),
  );
  const desvios: string[] = [];
  const agenda = datas.map((data) => {
    const nivel = nivelDoDia(data);
    let pista = filas.get(nivel)?.shift();
    if (!pista) {
      const maior = [...filas.values()].sort((a, b) => b.length - a.length)[0];
      pista = maior?.shift();
      if (!pista) throw new Error('Faltaram pistas para preencher o calendário.');
      desvios.push(`${iso(data)} (nível ${nivel} → ${pista.difficulty})`);
    }
    return { data, pista };
  });
  return { agenda, desvios };
}

async function carregarPistas() {
  const existentes = await prisma.clue.count();
  if (existentes > 0 && process.env.SEED_RECRIAR !== 'true') {
    console.log(`Pistas: o banco já tem ${existentes}, nada feito (SEED_RECRIAR=true recarrega).`);
    return;
  }

  const markdown = readFileSync(join(__dirname, 'seed', 'pistas-iniciais.md'), 'utf8');
  const pistas = lerPistas(markdown);
  // As charadas de ensino (Como jogar) mostram a resposta: nenhuma pode ir para o jogo
  const repetidas = pistas.filter((p) => RESPOSTAS_DE_ENSINO.includes(normalizar(p.answer)));
  if (repetidas.length)
    throw new Error(
      `Respostas usadas nas charadas de ensino (packages/shared/src/exemplos.ts): ${repetidas.map((p) => p.answer).join(', ')}`,
    );
  const total = DIAS_ANTES + DIAS_DEPOIS;
  if (pistas.length < total)
    throw new Error(`O .md tem ${pistas.length} pistas; são precisas ${total}.`);

  const base = hoje();
  const datas = Array.from({ length: total }, (_, i) => somarDias(base, i - DIAS_ANTES));
  const primeira = iso(somarDias(base, -DIAS_ANTES));
  const ultima = iso(somarDias(base, DIAS_DEPOIS - 1));
  const { agenda, desvios } = distribuir(pistas, datas);

  const dados = agenda.map(({ data, pista }, i) => {
    const { ordem, ...campos } = pista;
    void ordem; // só serve às mensagens de erro do leitor
    const entrada = {
      ...campos,
      number: i + 1,
      publishDate: iso(data),
      status: 'scheduled' as const,
      author: AUTOR,
    };
    pistaEntradaSchema.parse(entrada); // o mesmo schema do painel admin
    return {
      ...campos,
      number: i + 1,
      publishDate: data,
      answerNorm: normalizar(campos.answer),
      status: 'scheduled' as const,
      author: AUTOR,
    };
  });

  await prisma.$transaction([
    // Partidas apontam para pistas: em desenvolvimento, recriar apaga tudo junto
    prisma.guess.deleteMany(),
    prisma.play.deleteMany(),
    prisma.clueDailyStats.deleteMany(),
    prisma.clue.deleteMany(),
    prisma.clue.createMany({ data: dados }),
  ]);

  const porNivel = [1, 2, 3].map((n) => dados.filter((d) => d.difficulty === n).length);
  console.log(
    `Pistas: ${dados.length} carregadas, de ${primeira} a ${ultima}. ` +
      `Arquivo até ${iso(somarDias(base, -1))}, pista do dia em ${base}. Níveis 1/2/3: ${porNivel.join('/')}.`,
  );
  if (desvios.length)
    console.log(`  Dias fora do calendário por falta de pista do nível: ${desvios.join(', ')}`);
  const sobra = pistas.length - total;
  if (sobra > 0) console.log(`  ${sobra} pistas do .md ficaram de fora.`);
}

async function criarConta(papel: Role, nome: string, emailPadrao: string, prefixo: string) {
  const email = (process.env[`${prefixo}_EMAIL`] || emailPadrao).toLowerCase();
  if (await prisma.user.findUnique({ where: { email } })) {
    console.log(`Conta ${papel}: ${email} já existe, nada feito.`);
    return;
  }
  const informada = process.env[`${prefixo}_PASSWORD`];
  const senha =
    informada && !/^troque/i.test(informada) ? informada : randomBytes(12).toString('base64url');
  await prisma.user.create({
    data: {
      name: nome,
      email,
      passwordHash: await bcrypt.hash(senha, BCRYPT_CUSTO),
      role: papel,
      // Toda conta tem o seu jogador (como no cadastro pela API)
      player: { create: { id: randomUUID() } },
    },
  });
  console.log(
    informada === senha
      ? `Conta ${papel}: ${email} criada com a senha de ${prefixo}_PASSWORD.`
      : `Conta ${papel}: ${email} criada. Senha (anote, não aparece de novo): ${senha}`,
  );
}

async function main() {
  await carregarPistas();
  await criarConta('admin', 'Admin', 'admin@criptica.local', 'SEED_ADMIN');
  await criarConta('player', 'Jogador', 'jogador@criptica.local', 'SEED_PLAYER');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

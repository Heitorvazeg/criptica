/**
 * Seed de desenvolvimento: carrega as 20 pistas do guia.
 * As datas começam 10 dias atrás, para o arquivo já ter pistas, e seguem uma por dia.
 * Rodar: pnpm db:seed (a partir da raiz, com o Postgres de pé).
 */
import { PrismaClient } from '@prisma/client';
import { hoje, normalizar, pistaEntradaSchema } from '@criptica/shared';
import { PISTAS_GUIA } from './pistas-guia';

const prisma = new PrismaClient();
const DIAS_ANTES = 10;

function somarDias(data: string, dias: number): Date {
  const d = new Date(`${data}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d;
}

async function main() {
  const base = hoje();
  // Libera as datas antes de redistribuir (publish_date é única)
  await prisma.clue.updateMany({
    where: { number: { lte: PISTAS_GUIA.length } },
    data: { publishDate: null },
  });
  for (const [indice, pista] of PISTAS_GUIA.entries()) {
    const number = indice + 1;
    const publishDate = somarDias(base, indice - DIAS_ANTES);
    // Valida com o mesmo schema do painel admin
    pistaEntradaSchema.parse({
      ...pista,
      number,
      publishDate: publishDate.toISOString().slice(0, 10),
      status: 'scheduled',
      author: 'Equipe',
    });
    const dados = {
      ...pista,
      publishDate,
      answerNorm: normalizar(pista.answer),
      status: 'scheduled' as const,
      author: 'Equipe',
    };
    await prisma.clue.upsert({ where: { number }, update: dados, create: { number, ...dados } });
  }
  console.log(
    `Seed: ${PISTAS_GUIA.length} pistas, a partir de ${somarDias(base, -DIAS_ANTES).toISOString().slice(0, 10)}.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

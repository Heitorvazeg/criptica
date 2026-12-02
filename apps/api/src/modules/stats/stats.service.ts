import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import {
  CodigosErro,
  FUSO_JOGO,
  hoje,
  type EstatisticasDia,
  type EstatisticasJogador,
} from '@criptica/shared';
import { ClueService } from '../clue/clue.service';
import { dataDeHoje, somarDias } from '../../common/utils/datas';
import { PrismaService } from '../../database/prisma.service';
import { AppException } from '../../common/errors/app.exception';
import { montarPerfil } from './perfil';

interface Agregado {
  players: number;
  solved: number;
  revealed: number;
  abandoned: number;
  avg_hints: number | null;
  median_ms: number | null;
}

@Injectable()
export class StatsService {
  private readonly log = new Logger(StatsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly clues: ClueService,
  ) {}

  /** Perfil agregado do jogador (anônimo ou com conta). Uma partida por pista: o volume é pequeno. */
  async perfil(playerId: string): Promise<EstatisticasJogador> {
    const partidas = await this.prisma.play.findMany({
      where: { playerId },
      select: {
        outcome: true,
        hintsUsed: true,
        hintSteps: true,
        lettersRevealed: true,
        wrongGuesses: true,
        durationMs: true,
        fromArchive: true,
        startedAt: true,
        finishedAt: true,
        clue: {
          select: {
            number: true,
            publishDate: true,
            text: true,
            enumeration: true,
            types: true,
            difficulty: true,
          },
        },
      },
    });
    return montarPerfil(partidas, hoje());
  }

  /** Estatísticas do dia, só para quem já terminou a partida. */
  async doJogador(numero: number, playerId: string): Promise<EstatisticasDia> {
    const clue = await this.clues.publicada(numero);
    const play = await this.prisma.play.findUnique({
      where: { playerId_clueId: { playerId, clueId: clue.id } },
      select: { outcome: true },
    });
    if (!play?.outcome)
      throw AppException.proibido(
        CodigosErro.ESTATISTICA_BLOQUEADA,
        'Termine a partida para ver as estatísticas',
      );

    const cache =
      (await this.prisma.clueDailyStats.findUnique({ where: { clueId: clue.id } })) ??
      (await this.atualizar(clue.id));
    return {
      players: cache.players,
      solved: cache.solved,
      revealed: cache.revealed,
      avgHints: cache.avgHints,
      medianMs: cache.medianMs,
      stars: cache.stars as EstatisticasDia['stars'],
      topWrong: cache.topWrong as EstatisticasDia['topWrong'],
      refreshedAt: cache.refreshedAt.toISOString(),
    };
  }

  /** Recalcula o cache de uma pista. Conta só partidas do dia (from_archive = false). */
  async atualizar(clueId: number) {
    const [agg] = await this.prisma.$queryRaw<Agregado[]>`
      SELECT
        count(*)::int                                          AS players,
        count(*) FILTER (WHERE outcome = 'solved')::int        AS solved,
        count(*) FILTER (WHERE outcome = 'revealed')::int      AS revealed,
        count(*) FILTER (WHERE outcome IS NULL)::int           AS abandoned,
        avg(hints_used + letters_revealed)
          FILTER (WHERE outcome = 'solved')::float             AS avg_hints,
        round(percentile_cont(0.5) WITHIN GROUP (ORDER BY duration_ms)
          FILTER (WHERE outcome = 'solved'))::int              AS median_ms
      FROM plays
      WHERE clue_id = ${clueId} AND from_archive = false`;

    // Mesma regra de estrelas() do pacote shared, em SQL
    const porEstrela = await this.prisma.$queryRaw<{ stars: number; n: number }[]>`
      SELECT
        CASE
          WHEN outcome = 'solved' AND hints_used + letters_revealed = 0 THEN 3
          WHEN outcome = 'solved' AND hints_used + letters_revealed = 1 THEN 2
          WHEN outcome = 'solved' THEN 1
          ELSE 0
        END::int AS stars,
        count(*)::int AS n
      FROM plays
      WHERE clue_id = ${clueId} AND from_archive = false AND outcome IS NOT NULL
      GROUP BY 1`;

    const topWrong = await this.prisma.$queryRaw<{ guess: string; count: number }[]>`
      SELECT g.guess_norm AS guess, count(*)::int AS count
      FROM guesses g JOIN plays p ON p.id = g.play_id
      WHERE p.clue_id = ${clueId} AND p.from_archive = false
      GROUP BY 1 ORDER BY 2 DESC LIMIT 5`;

    const stars = { '0': 0, '1': 0, '2': 0, '3': 0 };
    for (const linha of porEstrela) stars[String(linha.stars) as keyof typeof stars] = linha.n;

    const dados = {
      players: agg?.players ?? 0,
      solved: agg?.solved ?? 0,
      revealed: agg?.revealed ?? 0,
      avgHints: agg?.avg_hints ?? null,
      medianMs: agg?.median_ms ?? null,
      stars,
      topWrong,
      refreshedAt: new Date(),
    };
    return this.prisma.clueDailyStats.upsert({
      where: { clueId },
      create: { clueId, ...dados },
      update: dados,
    });
  }

  /** A cada 5 minutos: atualiza a pista de hoje. */
  @Cron('*/5 * * * *')
  async atualizarHoje() {
    await this.atualizarDoDia(dataDeHoje());
  }

  /** Logo depois da meia-noite: versão final das estatísticas de ontem. */
  @Cron('5 0 * * *', { timeZone: FUSO_JOGO })
  async fecharOntem() {
    await this.atualizarDoDia(somarDias(dataDeHoje(), -1));
  }

  private async atualizarDoDia(data: Date) {
    const clue = await this.prisma.clue.findFirst({
      where: { publishDate: data, status: 'scheduled' },
      select: { id: true },
    });
    if (clue) await this.atualizar(clue.id);
    else this.log.warn(`Sem pista em ${data.toISOString().slice(0, 10)}`);
  }
}

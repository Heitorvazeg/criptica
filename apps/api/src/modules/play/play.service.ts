import { Injectable } from '@nestjs/common';
import type { Clue, Play } from '@criptica/db';
import {
  estrelas,
  hoje,
  normalizar,
  tipoPistaSchema,
  type ConteudoDica,
  type DegrauDica,
  type EstadoPartida,
  type LetraRevelada,
  type RespostaPalpite,
  CodigosErro,
} from '@criptica/shared';
import { z } from 'zod';
import { paraIso } from '../../common/utils/datas';
import { ClueService } from '../clue/clue.service';
import { PrismaService } from '../../database/prisma.service';
import { conteudoDica, lerMarcacoes } from './dicas';
import { AppException } from '../../common/errors/app.exception';

type PartidaComPista = Play & { clue: Clue };

@Injectable()
export class PlayService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly clues: ClueService,
  ) {}

  /** Cria ou retoma a partida. Recarregar a página volta para a mesma partida. */
  async iniciar(playerId: string, numero: number): Promise<EstadoPartida> {
    const clue = await this.clues.publicada(numero);
    await this.prisma.player.upsert({
      where: { id: playerId },
      create: { id: playerId },
      update: { lastSeenAt: new Date() },
    });
    const doArquivo = clue.publishDate ? paraIso(clue.publishDate) < hoje() : false;
    const play = await this.prisma.play.upsert({
      where: { playerId_clueId: { playerId, clueId: clue.id } },
      create: { playerId, clueId: clue.id, fromArchive: doArquivo },
      update: {},
    });
    return this.estado({ ...play, clue });
  }

  async estadoAtual(playId: string, playerId: string): Promise<EstadoPartida> {
    return this.estado(await this.carregar(playId, playerId));
  }

  async dica(
    playId: string,
    playerId: string,
    tipo: 'step' | 'letter',
    degrau?: DegrauDica,
  ): Promise<ConteudoDica | LetraRevelada> {
    const play = await this.carregarAberta(playId, playerId);
    if (tipo === 'step') {
      const abertas = new Set(play.hintSteps);
      const escolhido = degrau ?? ([1, 2, 3] as const).find((d) => !abertas.has(d));
      if (!escolhido)
        throw AppException.conflito(CodigosErro.SEM_MAIS_DICAS, 'Todas as dicas já foram abertas');
      // Condicional: dois cliques na mesma dica contam uma ajuda só
      await this.prisma.play.updateMany({
        where: { id: play.id, NOT: { hintSteps: { has: escolhido } } },
        data: { hintSteps: { push: escolhido }, hintsUsed: { increment: 1 } },
      });
      return conteudoDica(play.clue, escolhido);
    }
    const posicao = play.lettersRevealed;
    if (posicao >= play.clue.answerNorm.length)
      throw AppException.conflito(
        CodigosErro.SEM_MAIS_LETRAS,
        'Todas as letras já foram reveladas',
      );
    await this.prisma.play.update({
      where: { id: play.id },
      data: { lettersRevealed: posicao + 1 },
    });
    return { position: posicao, letter: play.clue.answerNorm[posicao]! };
  }

  async palpite(playId: string, playerId: string, palpite: string): Promise<RespostaPalpite> {
    const play = await this.carregarAberta(playId, playerId);
    const norm = normalizar(palpite);
    const tamanho = play.clue.answerNorm.length;
    // Palpite com número errado de letras é recusado sem contar (guia, seção 5)
    if (norm.length !== tamanho) {
      throw AppException.regra(CodigosErro.TAMANHO_ERRADO, `A resposta tem ${tamanho} letras`, {
        tamanho,
      });
    }
    if (norm === play.clue.answerNorm) {
      return { correct: true, state: await this.encerrar(play, 'solved') };
    }
    const [atualizada] = await this.prisma.$transaction([
      this.prisma.play.update({ where: { id: play.id }, data: { wrongGuesses: { increment: 1 } } }),
      this.prisma.guess.create({ data: { playId: play.id, guessNorm: norm } }),
    ]);
    return { correct: false, wrongGuesses: atualizada.wrongGuesses };
  }

  async revelar(playId: string, playerId: string): Promise<EstadoPartida> {
    return this.encerrar(await this.carregarAberta(playId, playerId), 'revealed');
  }

  /** Botão "apagar meus dados": remove o jogador, as partidas e os palpites. */
  async apagarJogador(playerId: string): Promise<void> {
    await this.prisma.player.deleteMany({ where: { id: playerId } });
  }

  // ---------- internos ----------

  private async carregar(playId: string, playerId: string): Promise<PartidaComPista> {
    const play = await this.prisma.play.findUnique({
      where: { id: playId },
      include: { clue: true },
    });
    if (!play || play.playerId !== playerId)
      throw AppException.naoEncontrado(
        CodigosErro.PARTIDA_NAO_ENCONTRADA,
        'Partida não encontrada',
      );
    return play;
  }

  private async carregarAberta(playId: string, playerId: string): Promise<PartidaComPista> {
    const play = await this.carregar(playId, playerId);
    if (play.outcome)
      throw AppException.conflito(CodigosErro.PARTIDA_ENCERRADA, 'Partida encerrada');
    return play;
  }

  private async encerrar(
    play: PartidaComPista,
    desfecho: 'solved' | 'revealed',
  ): Promise<EstadoPartida> {
    const agora = new Date();
    // Tempo medido no servidor; só a primeira chamada encerra
    await this.prisma.play.updateMany({
      where: { id: play.id, outcome: null },
      data: {
        outcome: desfecho,
        finishedAt: agora,
        durationMs: agora.getTime() - play.startedAt.getTime(),
      },
    });
    return this.estadoAtual(play.id, play.playerId);
  }

  private estado(play: PartidaComPista): EstadoPartida {
    const { clue } = play;
    const hints: ConteudoDica[] = [];
    // Sempre na ordem 1, 2, 3, qualquer que tenha sido a ordem de abertura
    for (const d of [1, 2, 3] as const)
      if (play.hintSteps.includes(d)) hints.push(conteudoDica(clue, d));
    const letters: LetraRevelada[] = [];
    for (let p = 0; p < play.lettersRevealed; p++)
      letters.push({ position: p, letter: clue.answerNorm[p]! });

    return {
      playId: play.id,
      clueNumber: clue.number,
      length: clue.answerNorm.length,
      hints,
      letters,
      wrongGuesses: play.wrongGuesses,
      outcome: play.outcome,
      fromArchive: play.fromArchive,
      // A resposta só sai da API quando a partida termina
      result: play.outcome
        ? {
            answer: clue.answer,
            annotations: lerMarcacoes(clue),
            explanation: clue.explanation,
            types: z.array(tipoPistaSchema).parse(clue.types),
            stars: estrelas(play.outcome, play.hintsUsed, play.lettersRevealed),
            hints: ([1, 2, 3] as const).map((d) => conteudoDica(clue, d)),
          }
        : null,
    };
  }
}

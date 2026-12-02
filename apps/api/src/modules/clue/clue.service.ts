import { Injectable } from '@nestjs/common';
import type { Clue } from '@criptica/db';
import { CodigosErro, estrelas, type ItemArquivo, type PistaPublica } from '@criptica/shared';
import { dataDeHoje, paraIso } from '../../common/utils/datas';
import { PrismaService } from '../../database/prisma.service';
import { paraPublica } from './clue.mapper';
import { AppException } from '../../common/errors/app.exception';

@Injectable()
export class ClueService {
  constructor(private readonly prisma: PrismaService) {}

  /** Pista de hoje, no fuso de Brasília. */
  async hoje(): Promise<PistaPublica> {
    const clue = await this.prisma.clue.findFirst({
      where: { publishDate: dataDeHoje(), status: 'scheduled' },
    });
    if (!clue)
      throw AppException.naoEncontrado(
        CodigosErro.SEM_PISTA_HOJE,
        'Nenhuma charada agendada para hoje',
      );
    return paraPublica(clue);
  }

  /** Pista publicada (publish_date <= hoje). Pistas futuras nunca vazam. */
  async publicada(numero: number): Promise<Clue> {
    const clue = await this.prisma.clue.findFirst({
      where: { number: numero, status: 'scheduled', publishDate: { lte: dataDeHoje() } },
    });
    if (!clue)
      throw AppException.naoEncontrado(CodigosErro.PISTA_NAO_ENCONTRADA, 'Charada não encontrada');
    return clue;
  }

  async porNumero(numero: number): Promise<PistaPublica> {
    return paraPublica(await this.publicada(numero));
  }

  /** Charadas do mês publicadas até hoje (inclusive), com as estrelas do jogador. */
  async arquivo(mes: string, playerId: string): Promise<ItemArquivo[]> {
    const [ano, m] = mes.split('-').map(Number) as [number, number];
    const inicio = new Date(Date.UTC(ano, m - 1, 1));
    const fim = new Date(Date.UTC(ano, m, 1));
    const hoje = dataDeHoje();
    const clues = await this.prisma.clue.findMany({
      where: {
        status: 'scheduled',
        publishDate: { gte: inicio, lt: fim, lte: hoje },
      },
      orderBy: { publishDate: 'asc' },
      include: {
        plays: {
          where: { playerId },
          select: { outcome: true, hintsUsed: true, lettersRevealed: true },
        },
      },
    });
    return clues.map((c) => {
      const play = c.plays[0];
      return {
        number: c.number,
        publishDate: c.publishDate ? paraIso(c.publishDate) : '',
        outcome: play?.outcome ?? null,
        stars: play?.outcome ? estrelas(play.outcome, play.hintsUsed, play.lettersRevealed) : null,
      };
    });
  }
}

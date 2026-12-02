import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import {
  CodigosErro,
  FUSO_JOGO,
  normalizar,
  RESPOSTAS_DE_ENSINO,
  type PistaEntrada,
} from '@criptica/shared';
import { dataDeHoje, paraData } from '../../common/utils/datas';
import { PrismaService } from '../../database/prisma.service';
import { AppException } from '../../common/errors/app.exception';

/** Abaixo disso, a equipe é avisada (plano: "alerta abaixo de 30"). */
const ESTOQUE_MINIMO = 30;

@Injectable()
export class AdminService {
  private readonly log = new Logger(AdminService.name);

  constructor(private readonly prisma: PrismaService) {}

  listar() {
    return this.prisma.clue.findMany({ orderBy: { number: 'asc' } });
  }

  async buscar(numero: number) {
    const clue = await this.prisma.clue.findUnique({ where: { number: numero } });
    if (!clue)
      throw AppException.naoEncontrado(CodigosErro.PISTA_NAO_ENCONTRADA, 'Charada não encontrada');
    return clue;
  }

  criar(entrada: PistaEntrada) {
    return this.prisma.clue.create({ data: this.paraBanco(entrada) });
  }

  async atualizar(numero: number, entrada: PistaEntrada) {
    await this.buscar(numero);
    return this.prisma.clue.update({ where: { number: numero }, data: this.paraBanco(entrada) });
  }

  /** answer_norm é sempre gravada aqui, com normalizar(), nunca à mão. */
  private paraBanco(e: PistaEntrada) {
    // O Como jogar mostra a resposta das charadas de ensino: elas não podem ir para o jogo
    if (RESPOSTAS_DE_ENSINO.includes(normalizar(e.answer)))
      throw AppException.regra(
        CodigosErro.RESPOSTA_DE_ENSINO,
        'Essa resposta é usada numa charada de ensino do Como jogar. Escolha outra resposta.',
      );
    return {
      number: e.number,
      publishDate: e.publishDate ? paraData(e.publishDate) : null,
      text: e.text,
      enumeration: e.enumeration,
      answer: e.answer,
      answerNorm: normalizar(e.answer),
      types: e.types,
      difficulty: e.difficulty,
      annotations: e.annotations,
      hints: e.hints,
      explanation: e.explanation,
      status: e.status,
      author: e.author,
    };
  }

  /** Todo dia de manhã: avisa se houver menos de 30 pistas agendadas daqui para frente. */
  @Cron('0 9 * * *', { timeZone: FUSO_JOGO })
  async verificarEstoque() {
    const restantes = await this.prisma.clue.count({
      where: { status: 'scheduled', publishDate: { gt: dataDeHoje() } },
    });
    if (restantes < ESTOQUE_MINIMO) {
      this.log.warn(`Estoque baixo: ${restantes} pistas agendadas (mínimo ${ESTOQUE_MINIMO})`);
    }
    return restantes;
  }
}

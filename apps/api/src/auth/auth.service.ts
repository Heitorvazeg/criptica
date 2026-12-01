import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma, type User } from '@criptica/db';
import {
  CodigosErro,
  type Cadastro,
  type Login,
  type RespostaSessao,
  type UsuarioPublico,
} from '@criptica/shared';
import { randomUUID } from 'node:crypto';
import { AppException } from '../common/errors/app.exception';
import { logger } from '../common/logger/winston.config';
import { PrismaService } from '../database/prisma.service';
import { ACCESS_TTL_SEGUNDOS } from './auth.constants';
import { conferirSenha, hashSenha } from './credenciais';
import type { JwtPayload } from './interfaces/usuario-autenticado';
import { SessoesService } from './sessoes.service';

const credenciaisInvalidas = () =>
  AppException.naoAutenticado(CodigosErro.CREDENCIAIS_INVALIDAS, 'E-mail ou senha incorretos');

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly sessoes: SessoesService,
  ) {}

  /** Cria a conta (sempre com papel player) e já entra. */
  async cadastrar(dados: Cadastro, playerId?: string): Promise<RespostaSessao> {
    let user: User;
    try {
      user = await this.prisma.user.create({
        data: {
          name: dados.name,
          email: dados.email,
          passwordHash: await hashSenha(dados.password),
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw AppException.conflito(
          CodigosErro.EMAIL_EM_USO,
          'Já existe uma conta com este e-mail',
        );
      }
      throw e;
    }
    logger.info('conta_criada', { userId: user.id });
    return this.abrirSessao(user, playerId);
  }

  async entrar(dados: Login, playerId?: string): Promise<RespostaSessao> {
    const user = await this.prisma.user.findUnique({ where: { email: dados.email } });
    // conferirSenha roda mesmo sem usuário: o tempo de resposta não revela quem tem conta
    if (!(await conferirSenha(dados.password, user?.passwordHash)) || !user) {
      throw credenciaisInvalidas();
    }
    if (!user.active) {
      throw AppException.proibido(CodigosErro.USUARIO_DESATIVADO, 'Esta conta está desativada');
    }
    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return this.abrirSessao(user, playerId);
  }

  async renovar(refreshToken: string): Promise<RespostaSessao> {
    const user = await this.sessoes.usar(refreshToken);
    if (!user)
      throw AppException.naoAutenticado(
        CodigosErro.SESSAO_INVALIDA,
        'Sessão expirada. Entre de novo.',
      );
    const player = await this.jogadorDaConta(user.id, undefined);
    return {
      accessToken: await this.assinar(user),
      expiresIn: ACCESS_TTL_SEGUNDOS,
      refreshToken,
      user: publico(user),
      playerId: player,
    };
  }

  sair(refreshToken: string): Promise<void> {
    return this.sessoes.revogar(refreshToken);
  }

  async eu(userId: string): Promise<UsuarioPublico> {
    return publico(await this.prisma.user.findUniqueOrThrow({ where: { id: userId } }));
  }

  private async abrirSessao(user: User, playerId?: string): Promise<RespostaSessao> {
    const [accessToken, refreshToken, player] = await Promise.all([
      this.assinar(user),
      this.sessoes.criar(user.id, user.credentialVersion),
      this.jogadorDaConta(user.id, playerId),
    ]);
    return {
      accessToken,
      expiresIn: ACCESS_TTL_SEGUNDOS,
      refreshToken,
      user: publico(user),
      playerId: player,
    };
  }

  private assinar(user: User): Promise<string> {
    const payload: JwtPayload = { sub: user.id, role: user.role, cv: user.credentialVersion };
    return this.jwt.signAsync(payload);
  }

  /**
   * Liga o jogador do aparelho à conta e devolve o ID que o aparelho deve usar.
   * - Conta sem jogador: adota o do aparelho (se ele não for de outra conta) ou cria um.
   * - Conta com jogador: as partidas anônimas do aparelho passam para a conta
   *   (menos as de pistas que a conta já jogou) e o jogador anônimo é apagado.
   */
  async jogadorDaConta(userId: string, playerIdAparelho: string | undefined): Promise<string> {
    return this.prisma.$transaction(async (tx) => {
      const daConta = await tx.player.findUnique({ where: { userId } });
      const aparelho = playerIdAparelho
        ? await tx.player.findUnique({ where: { id: playerIdAparelho } })
        : null;

      if (!daConta) {
        if (playerIdAparelho && !aparelho) {
          await tx.player.create({ data: { id: playerIdAparelho, userId } });
          return playerIdAparelho;
        }
        if (aparelho && !aparelho.userId) {
          await tx.player.update({ where: { id: aparelho.id }, data: { userId } });
          return aparelho.id;
        }
        const novo = await tx.player.create({ data: { id: randomUUID(), userId } });
        return novo.id;
      }

      if (aparelho && !aparelho.userId && aparelho.id !== daConta.id) {
        const jaJogadas = await tx.play.findMany({
          where: { playerId: daConta.id },
          select: { clueId: true },
        });
        await tx.play.updateMany({
          where: { playerId: aparelho.id, clueId: { notIn: jaJogadas.map((p) => p.clueId) } },
          data: { playerId: daConta.id },
        });
        await tx.player.delete({ where: { id: aparelho.id } });
      }
      return daConta.id;
    });
  }
}

function publico(u: User): UsuarioPublico {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

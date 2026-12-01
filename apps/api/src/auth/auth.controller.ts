import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  cadastroSchema,
  loginSchema,
  refreshSchema,
  type Cadastro,
  type Login,
  type Refresh,
} from '@criptica/shared';
import { ZodPipe } from '../common/pipes/zod.pipe';
import { AuthService } from './auth.service';
import { Autenticado } from './decorators/autenticado.decorator';
import { PlayerIdOpcional } from './decorators/player-id.decorator';
import { UsuarioAtual } from './decorators/usuario-atual.decorator';
import type { UsuarioAutenticado } from './interfaces/usuario-autenticado';

/** Limite apertado nas rotas que conferem senha (contra tentativa e erro). */
const LIMITE_SENHA = { medium: { ttl: 60_000, limit: 10 }, long: { ttl: 3_600_000, limit: 50 } };

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** Cria a conta e já entra. Envie o X-Player-Id para levar o progresso do aparelho. */
  @Post('signup')
  @Throttle(LIMITE_SENHA)
  signup(
    @Body(new ZodPipe(cadastroSchema)) dados: Cadastro,
    @PlayerIdOpcional() playerId?: string,
  ) {
    return this.auth.cadastrar(dados, playerId);
  }

  @Post('login')
  @HttpCode(200)
  @Throttle(LIMITE_SENHA)
  login(@Body(new ZodPipe(loginSchema)) dados: Login, @PlayerIdOpcional() playerId?: string) {
    return this.auth.entrar(dados, playerId);
  }

  /** Novo access token a partir do refresh. */
  @Post('refresh')
  @HttpCode(200)
  refresh(@Body(new ZodPipe(refreshSchema)) dados: Refresh) {
    return this.auth.renovar(dados.refreshToken);
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Body(new ZodPipe(refreshSchema)) dados: Refresh) {
    await this.auth.sair(dados.refreshToken);
  }

  @Get('me')
  @Autenticado()
  @ApiBearerAuth('jwt')
  me(@UsuarioAtual() user: UsuarioAutenticado) {
    return this.auth.eu(user.id);
  }
}

import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { lerSegredo } from '../core/config/segredos';
import { ACCESS_TTL_SEGUNDOS, JWT_AUDIENCE, JWT_ISSUER } from './auth.constants';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AdminGuard } from './guards/admin.guard';
import { ApiKeyGuard } from './guards/api-key.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { PapeisGuard } from './guards/papeis.guard';
import { SessoesService } from './sessoes.service';

/**
 * Identificação e acesso.
 * - Jogador anônimo: X-Player-Id (@PlayerId). Jogar não exige conta.
 * - Conta: e-mail e senha, access token JWT curto + refresh opaco (sessões no banco).
 *   Papéis: player e admin (@Papeis). @Autenticado exige login; @UsuarioAtual lê a conta.
 * - Admin: conta admin ou chave de API do servidor do Next (AdminGuard).
 * Recuperação de senha por e-mail fica para quando houver envio de e-mail.
 */
@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: lerSegredo('JWT_SECRET', config.get<string>('JWT_SECRET')),
        signOptions: {
          algorithm: 'HS256',
          expiresIn: ACCESS_TTL_SEGUNDOS,
          issuer: JWT_ISSUER,
          audience: JWT_AUDIENCE,
        },
        verifyOptions: { algorithms: ['HS256'], issuer: JWT_ISSUER, audience: JWT_AUDIENCE },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    SessoesService,
    ApiKeyGuard,
    AdminGuard,
    // Ordem importa: primeiro identifica a conta, depois confere o papel
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PapeisGuard },
  ],
  exports: [AuthService, ApiKeyGuard, AdminGuard],
})
export class AuthModule {}
